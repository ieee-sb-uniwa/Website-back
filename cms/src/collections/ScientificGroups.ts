import type { CollectionConfig } from 'payload'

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

export const ScientificGroups: CollectionConfig = {
  slug: 'scientific_groups',
  labels: {
    singular: 'Scientific Group',
    plural: 'Scientific Groups',
  },
  defaultSort: '-createdAt',
  access: {
    read: () => true,
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'name_short', 'wallpaper', 'logo'],
  },
  hooks: {
    beforeValidate: [
      async ({ data, req }) => {
        if (!data) return data

        if (data.wallpaperMedia) {
          const path = await resolveMediaPath(req, data.wallpaperMedia)
          if (path) data.wallpaper = path
        }

        if (data.logoMedia) {
          const path = await resolveMediaPath(req, data.logoMedia)
          if (path) data.logo = path
        }

        if (Array.isArray(data.imagesMedia) && data.imagesMedia.length > 0) {
          const paths: string[] = []
          for (const item of data.imagesMedia) {
            const path = await resolveMediaPath(req, item)
            if (path) paths.push(path)
          }
          if (paths.length > 0) data.images = paths
        }

        if (!Array.isArray(data.images)) {
          data.images = []
        }

        return data
      },
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return doc

        const db = (req.payload.db as any)?.connection?.db
        if (!db) return doc

        const col = db.collection('scientific_groups')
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
    { name: 'name', type: 'text', required: true },
    { name: 'name_short', label: 'Short Name', type: 'text' },
    {
      type: 'row',
      fields: [
        {
          name: 'wallpaperMedia',
          label: 'Wallpaper (upload or choose)',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '55%' },
        },
        {
          name: 'wallpaperPreview',
          type: 'ui',
          admin: {
            width: '45%',
            components: {
              Field: '@/components/PathImagePreview#WallpaperPreview',
            },
          },
        },
      ],
    },
    {
      name: 'wallpaper',
      label: 'Wallpaper path (auto-filled when you pick above)',
      type: 'text',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'logoMedia',
          label: 'Logo (upload or choose)',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '55%' },
        },
        {
          name: 'logoPreview',
          type: 'ui',
          admin: {
            width: '45%',
            components: {
              Field: '@/components/PathImagePreview#LogoPreview',
            },
          },
        },
      ],
    },
    {
      name: 'logo',
      label: 'Logo path (auto-filled when you pick above)',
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
      name: 'info',
      type: 'group',
      fields: [
        {
          name: 'gr',
          type: 'group',
          fields: [{ name: 'description', type: 'textarea' }],
        },
        {
          name: 'en',
          type: 'group',
          fields: [{ name: 'description', type: 'textarea' }],
        },
      ],
    },
  ],
}
