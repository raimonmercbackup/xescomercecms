import type { CollectionConfig } from 'payload'

export const News: CollectionConfig = {
  slug: 'news',
  defaultSort: '-date',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'date', 'published'],
  },
  access: {
    read: ({ req }) =>
      req.user
        ? true
        : {
            published: {
              equals: true,
            },
          },
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      required: true,
    },
    {
      name: 'subtitle',
      type: 'text',
      localized: true,
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      required: true,
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
    },
    {
      name: 'date',
      type: 'date',
    },
    {
      name: 'location',
      type: 'text',
      localized: true,
    },
    {
      name: 'space',
      type: 'text',
      localized: true,
    },
    {
      name: 'order',
      type: 'number',
      required: true,
    },
    {
      name: 'published',
      type: 'checkbox',
      defaultValue: true,
      required: true,
    },
  ],
}
