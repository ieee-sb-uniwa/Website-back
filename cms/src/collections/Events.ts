import type { CollectionConfig, Field } from 'payload'

const infoLangFields: Field[] = [
  { name: 'title', type: 'text', required: true },
  { name: 'location', type: 'text', required: true },
  {
    name: 'keywords',
    type: 'text',
    hasMany: true,
    defaultValue: [],
    admin: {
      components: {
        Field: '@/components/KeywordsField#KeywordsField',
      },
    },
  },
  { name: 'description', type: 'textarea', required: true },
  {
    name: 'links',
    type: 'array',
    defaultValue: [],
    fields: [
      { name: 'title', type: 'text', required: true },
      { name: 'url', type: 'text', required: true },
    ],
  },
]
export const Events: CollectionConfig = {
  slug: 'events',
  defaultSort: '-date',
  access: {
    read: () => true,
  },
  admin: {
    defaultColumns: ['displayTitle', 'date', 'end_date', 'registration_deadline'],
  },
  hooks: {
    beforeValidate: [
      async ({ data, req }) => {
        if (!data) return data

        // Sync thumbnailMedia -> thumbnail ("/events/<filename>")
        if (data.thumbnailMedia) {
          const mediaId =
            typeof data.thumbnailMedia === 'object'
              ? data.thumbnailMedia.id
              : data.thumbnailMedia

          if (mediaId) {
            const mediaDoc = await req.payload.findByID({
              collection: 'media',
              id: mediaId,
              depth: 0,
            })
            if (mediaDoc?.filename) {
              const prefix = mediaDoc.prefix ? `${mediaDoc.prefix}/` : ''
              data.thumbnail = `/${prefix}${mediaDoc.filename}`
            }
          }
        }

        // Sync imagesMedia -> images (["/events/<filename>", ...])
        if (Array.isArray(data.imagesMedia) && data.imagesMedia.length > 0) {
          const paths: string[] = []
          for (const item of data.imagesMedia) {
            const mediaId = typeof item === 'object' ? item?.id : item
            if (!mediaId) continue
            const mediaDoc = await req.payload.findByID({
              collection: 'media',
              id: mediaId,
              depth: 0,
            })
            if (mediaDoc?.filename) {
              const prefix = mediaDoc.prefix ? `${mediaDoc.prefix}/` : ''
              paths.push(`/${prefix}${mediaDoc.filename}`)
            }
          }
          if (paths.length > 0) {
            data.images = paths
          }
        }

        if (!Array.isArray(data.images)) {
          data.images = []
        }

        if (data.info) {
          for (const lang of ['gr', 'en'] as const) {
            if (data.info[lang]) {
              if (!Array.isArray(data.info[lang].keywords)) data.info[lang].keywords = []
              if (!Array.isArray(data.info[lang].links)) data.info[lang].links = []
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

        const col = db.collection('events')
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
    {
      name: 'displayTitle',
      label: 'Title',
      type: 'text',
      virtual: true,
      admin: {
        hidden: true,
      },
      hooks: {
        afterRead: [
          ({ siblingData }) =>
            siblingData?.info?.en?.title || siblingData?.info?.gr?.title || 'Untitled event',
        ],
      },
    },
    { name: 'date', type: 'date', required: true },
    { name: 'end_date', type: 'date' },
    { name: 'registration_deadline', type: 'date' },
    { name: 'registration_form', type: 'text' },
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
      required: true,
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
      name: 'info',
      type: 'group',
      fields: [
        { name: 'gr', type: 'group', fields: infoLangFields },
        { name: 'en', type: 'group', fields: infoLangFields },
      ],
    },
  ],
}
