import type { CollectionConfig } from 'payload'
import { slugify } from '../utils/slugify'
import { getYouTubeEmbedUrl } from '../utils/youtubeUrl'

export const Musica: CollectionConfig = {
  slug: 'musica',
  labels: {
    singular: 'Musica entry',
    plural: 'Musica',
  },
  defaultSort: 'order',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'order'],
    description: 'Manage music entries shown in the public gallery.',
  },
  access: {
    read: () => true,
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
      label: 'Text',
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: 'Thumbnail',
    },
    {
      name: 'url',
      type: 'text',
      required: true,
      label: 'URL',
      admin: {
        placeholder: 'https://www.youtube.com/watch?v=...',
      },
      validate: (value: unknown) => {
        return typeof value === 'string' && getYouTubeEmbedUrl(value)
          ? true
          : 'Enter a valid YouTube video URL.'
      },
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
  ],
}
