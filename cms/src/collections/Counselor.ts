import type { CollectionConfig, Field } from 'payload'

async function resolveMediaPath(req: any, value: any): Promise<string | null> {
  const mediaId = typeof value === 'object' ? value?.id : value
  if (!mediaId) return null

  const mediaDoc = await req.payload.findByID({
    collection: 'media',
    id: mediaId,
    depth: 0,
  })
  if (!mediaDoc?.filename) return null

  const prefix = mediaDoc.prefix ? `${mediaDoc.prefix}/` : ''
  return `/${prefix}${mediaDoc.filename}`
}

const infoLangFields: Field[] = [
  { name: 'name', type: 'text', required: true },
  { name: 'role', type: 'text', required: true },
]

export const Counselor: CollectionConfig = {
  slug: 'counselor',
  dbName: 'counselor',
  labels: {
    singular: 'Counselor',
    plural: 'Counselor',
  },
  defaultSort: '-createdAt',
  access: {
    read: () => true,
    create: () => false,
    delete: () => false,
  },
  admin: {
    defaultColumns: ['displayName', 'displayRole', 'photo'],
  },
  hooks: {
    beforeValidate: [
      async ({ data, req }) => {
        if (!data) return data

        if (data.photoMedia) {
          const path = await resolveMediaPath(req, data.photoMedia)
          if (path) data.photo = path
        }

        if (!Array.isArray(data.socials)) {
          data.socials = []
        }

        return data
      },
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return doc

        const db = (req.payload.db as any)?.connection?.db
        if (!db) return doc

        const col = db.collection('counselor')
        const { ObjectId } = (req.payload.db as any).connection.base.mongo
        const _id = new ObjectId(String(doc.id))

        const current = await col.findOne({ _id }, { projection: { id: 1 } })
        if (typeof current?.id === 'number') return doc

        const [latest] = await col
          .find({ id: { $type: 'number' } }, { projection: { id: 1 } })
          .sort({ id: -1 })
          .limit(1)
          .toArray()

        const nextId = typeof latest?.id === 'number' ? latest.id + 1 : 0
        await col.updateOne({ _id }, { $set: { id: nextId } })

        return doc
      },
    ],
  },
  fields: [
    {
      name: 'displayName',
      label: 'Name',
      type: 'text',
      virtual: true,
      admin: { hidden: true },
      hooks: {
        afterRead: [
          ({ siblingData }) =>
            siblingData?.info?.en?.name || siblingData?.info?.gr?.name || 'Unnamed',
        ],
      },
    },
    {
      name: 'displayRole',
      label: 'Role',
      type: 'text',
      virtual: true,
      admin: { hidden: true },
      hooks: {
        afterRead: [
          ({ siblingData }) => siblingData?.info?.en?.role || siblingData?.info?.gr?.role || '',
        ],
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'photoMedia',
          label: 'Photo (upload or choose)',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '55%' },
        },
        {
          name: 'photoPreview',
          type: 'ui',
          admin: {
            width: '45%',
            components: {
              Field: '@/components/PathImagePreview#PhotoPreview',
            },
          },
        },
      ],
    },
    {
      name: 'photo',
      label: 'Photo path (auto-filled when you pick above)',
      type: 'text',
      required: true,
    },
    {
      name: 'socials',
      type: 'array',
      defaultValue: [],
      fields: [
        {
          name: 'type',
          type: 'select',
          required: true,
          options: ['linkedin', 'email', 'github', 'instagram', 'website'],
        },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'info',
      type: 'group',
      fields: [
        { name: 'gr', type: 'group', fields: infoLangFields },
        { name: 'en', type: 'group', fields: infoLangFields },
      ],
    },
  ],
}
