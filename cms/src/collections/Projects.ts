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
  { name: 'description', type: 'textarea' },
  { name: 'links', type: 'text', hasMany: true, defaultValue: [] },
]

export const Projects: CollectionConfig = {
  slug: 'projects',
  defaultSort: '-createdAt',
  access: {
    read: () => true,
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'sg', 'status', 'thumbnail'],
  },
  hooks: {
    beforeValidate: [
      async ({ data, req }) => {
        if (!data) return data

        if (data.thumbnailMedia) {
          const path = await resolveMediaPath(req, data.thumbnailMedia)
          if (path) data.thumbnail = path
        }

        if (Array.isArray(data.imagesMedia) && data.imagesMedia.length > 0) {
          const paths: string[] = []
          for (const item of data.imagesMedia) {
            const path = await resolveMediaPath(req, item)
            if (path) paths.push(path)
          }
          if (paths.length > 0) data.images = paths
        }

        if (!Array.isArray(data.images)) data.images = []
        if (!Array.isArray(data.technologies)) data.technologies = []

        if (data.info) {
          for (const lang of ['gr', 'en'] as const) {
            if (data.info[lang] && !Array.isArray(data.info[lang].links)) {
              data.info[lang].links = []
            }
          }
        }

        return data
      },
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return doc

        const db = (req.payload.db as any)?.connection?.db
        if (!db) return doc

        const col = db.collection('projects')
        const { ObjectId } = (req.payload.db as any).connection.base.mongo
        const _id = new ObjectId(String(doc.id))

        const current = await col.findOne({ _id }, { projection: { id: 1 } })
        if (typeof current?.id === 'number') return doc

        const [latest] = await col
          .find({ id: { $type: 'number' } }, { projection: { id: 1 } })
          .sort({ id: -1 })
          .limit(1)
          .toArray()

        const nextId = typeof latest?.id === 'number' ? latest.id + 1 : 1
        await col.updateOne({ _id }, { $set: { id: nextId } })

        return doc
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'sg',
          label: 'Scientific Group',
          type: 'text',
          required: true,
          admin: {
            width: '50%',
            components: {
              Field: '@/components/SgSelectField#SgSelectField',
            },
          },
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'Active',
          options: ['Active', 'Inactive'],
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'thumbnailMedia',
          label: 'Thumbnail (upload or choose)',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '55%' },
        },
        {
          name: 'thumbnailPreview',
          type: 'ui',
          admin: {
            width: '45%',
            components: {
              Field: '@/components/EventImagesPreview#EventThumbnailPreview',
            },
          },
        },
      ],
    },
    {
      name: 'thumbnail',
      label: 'Thumbnail path (auto-filled when you pick above)',
      type: 'text',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'imagesMedia',
          label: 'Images (upload or choose)',
          type: 'upload',
          relationTo: 'media',
          hasMany: true,
          admin: { width: '55%' },
        },
        {
          name: 'galleryPreview',
          type: 'ui',
          admin: {
            width: '45%',
            components: {
              Field: '@/components/EventImagesPreview#EventGalleryPreview',
            },
          },
        },
      ],
    },
    {
      name: 'images',
      label: 'Image paths (auto-filled when you pick above)',
      type: 'text',
      hasMany: true,
      defaultValue: [],
    },
    {
      name: 'technologies',
      type: 'text',
      hasMany: true,
      defaultValue: [],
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
