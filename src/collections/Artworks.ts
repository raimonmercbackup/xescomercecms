import type { CollectionConfig } from 'payload'
import { slugify } from '../utils/slugify'

export const Artworks: CollectionConfig = {
  slug: 'artworks',
  defaultSort: 'order',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'order', 'year', 'published'],
    description:
      'Manage artwork entries by category. Add a cover image and optional gallery images, then publish when ready.',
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
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      label: 'Category',
    },
    {
      name: 'year',
      type: 'text',
      required: true,
      label: 'Year',
    },
    {
      name: 'location',
      type: 'text',
      localized: true,
      label: 'Location',
    },
    {
      name: 'technique',
      type: 'text',
      localized: true,
      label: 'Technique',
    },
    {
      name: 'dimensions',
      type: 'text',
      localized: true,
      label: 'Dimensions',
    },
    {
      name: 'editor',
      type: 'text',
      localized: true,
      label: 'Editor',
    },
    {
      name: 'order',
      type: 'number',
      required: true,
      defaultValue: 0,
      admin: {
        description: 'Lower numbers appear first. Use unique values to control the order.',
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
