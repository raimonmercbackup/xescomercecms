import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    useAsTitle: 'alt',
    defaultColumns: ['alt', 'updatedAt'],
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      name: 'legacyPath',
      type: 'text',
      unique: true,
      admin: {
        hidden: true,
      },
    },
  ],
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/*', 'application/pdf'],
  },
}

export const CloudflareMedia: CollectionConfig = {
  ...Media,
  upload: {
    mimeTypes: ['image/*', 'application/pdf'],
    crop: false,
    focalPoint: false,
  },
}
