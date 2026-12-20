import type { CollectionConfig } from 'payload'
import { privateAccess, staff } from './access'

export const media = (staticDir: string): CollectionConfig => ({
  slug: 'media',
  labels: { singular: 'Photo', plural: 'Photos' },
  access: {
    ...privateAccess,
    // Visitors can load an image file, but only organisers can list or read the records.
    read: (args) => Boolean(args.isReadingStaticFile) || staff(args),
  },
  admin: {
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
    description:
      'Public images only. Anyone with the link can open a photo, even before the seminar is published. Keep files under 1 MB.',
  },
  upload: {
    staticDir,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    crop: false,
    focalPoint: false,
  },
  fields: [
    {
      name: 'alt',
      label: 'Alternative text',
      type: 'text',
      required: true,
      admin: { description: 'Describe the photo for people who cannot see it.' },
    },
  ],
})
