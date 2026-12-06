import type { CollectionConfig } from 'payload'

const mediaConfig = {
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
} satisfies Omit<CollectionConfig, 'upload'>

export const Media: CollectionConfig = {
  ...mediaConfig,
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/*', 'application/pdf'],
  },
}

export const CloudflareMedia: CollectionConfig = {
  ...mediaConfig,
  upload: {
    mimeTypes: ['image/*', 'application/pdf'],
    imageSizes: [],
    crop: false,
    focalPoint: false,
  },
}
