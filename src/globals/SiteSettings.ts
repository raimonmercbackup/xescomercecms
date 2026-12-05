import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'siteSettings',
  label: 'Site settings',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'aboutImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'landingBackground',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'heartImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'cvFile',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'locationOne',
      type: 'text',
    },
    {
      name: 'locationTwo',
      type: 'text',
    },
    {
      name: 'locationOneUrl',
      type: 'text',
    },
    {
      name: 'locationTwoUrl',
      type: 'text',
    },
    {
      name: 'socialLinks',
      type: 'array',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        {
          name: 'url',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'metaDescription',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'translations',
      type: 'json',
      localized: true,
      admin: {
        description: 'Editable interface strings for this language.',
      },
    },
  ],
}
