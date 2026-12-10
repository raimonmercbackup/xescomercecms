import type { CollectionConfig } from 'payload'
import { slugify } from '../utils/slugify'

export const News: CollectionConfig = {
  slug: 'news',
  defaultSort: 'order',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'order', 'date', 'published'],
    description:
      'Create and manage news and exhibition announcements. Complete the Catalan title and description, add a cover image, and publish when ready.',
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
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeValidate: [
      ({ data, operation }) => {
        if (
          operation !== 'create' ||
          !data ||
          (typeof data.slug === 'string' && data.slug.trim()) ||
          typeof data.name !== 'string'
        ) {
          return data
        }

        const slug = slugify(data.name)
        return slug ? { ...data, slug } : data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      localized: true,
      required: true,
      label: 'Title',
    },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      required: true,
      admin: {
        description: 'Generated from the title when this item is first created.',
        position: 'sidebar',
      },
    },
    {
      name: 'subtitle',
      type: 'text',
      localized: true,
      label: 'Subtitle',
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      required: true,
      label: 'Description',
      admin: {
        description: 'Markdown is supported, including links and line breaks.',
      },
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: 'Cover image',
    },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: 'Gallery images',
    },
    {
      name: 'date',
      type: 'date',
      label: 'Date',
    },
    {
      name: 'location',
      type: 'text',
      localized: true,
      label: 'Location',
    },
    {
      name: 'space',
      type: 'text',
      localized: true,
      label: 'Venue',
    },
    {
      name: 'order',
      type: 'number',
      required: true,
      defaultValue: 0,
      admin: {
        description: 'Lower numbers appear first. Use unique values to control the order; date does not determine position.',
      },
    },
    {
      name: 'published',
      type: 'checkbox',
      defaultValue: false,
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
