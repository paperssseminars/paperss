import { ValidationError, type CollectionConfig } from 'payload'
import { privateAccess } from './access'
import { historicBefore, instant } from '../schedule'

export const seminars: CollectionConfig = {
  slug: 'seminars',
  access: privateAccess,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'speaker', 'day', 'period', 'cancelled', '_status'],
    description:
      'Save incomplete drafts freely. Publish to update the public programme. All times are in Madrid.',
  },
  versions: { drafts: { validate: false } },
  fields: [
    { name: 'title', label: 'Paper title', type: 'text', required: true },
    { name: 'speaker', label: 'Speaker (full name)', type: 'text', required: true },
    { name: 'day', label: 'Date (YYYY-MM-DD)', type: 'text', required: true, index: true },
    { name: 'period', type: 'text', admin: { placeholder: 'Spring 2027' } },
    {
      type: 'row',
      fields: [
        { name: 'start', label: 'Start (HH:mm)', type: 'text' },
        { name: 'end', label: 'End (HH:mm)', type: 'text' },
      ],
    },
    { name: 'venue', type: 'text', label: 'Room or venue' },
    {
      name: 'online',
      type: 'text',
      label: 'Online meeting URL (HTTPS)',
      admin: { description: 'Enter a room, a meeting URL or both.' },
    },
    {
      // Display only: no data is stored.
      name: 'poster',
      type: 'ui',
      admin: { position: 'sidebar', components: { Field: '/cms/poster-field#PosterField' } },
    },
    {
      name: 'cancelled',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Publish this change to show the cancellation.' },
    },
    {
      name: 'historical',
      label: 'Verified historical record',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Only for verified seminars before ' +
          historicBefore +
          '. Leave uncertain records in draft.',
      },
    },
    { name: 'affiliation', type: 'text' },
    { name: 'position', type: 'text', label: 'Academic position' },
    {
      name: 'portrait',
      type: 'upload',
      relationTo: 'media',
      label: 'Speaker photo',
      admin: { description: 'Upload a photo or enter a URL below. The upload takes priority.' },
    },
    { name: 'photo', type: 'text', label: 'Speaker photo URL (HTTPS)' },
    { name: 'bio', type: 'textarea', label: 'Short biography' },
    { name: 'profile', type: 'text', label: 'Optional profile URL (HTTPS)' },
    { name: 'coauthors', type: 'text', label: 'Co-authors (optional)' },
    { name: 'abstract', type: 'textarea', label: 'Public abstract (optional)' },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc, draft, req }) => {
        const s = { ...originalDoc, ...data }
        if (draft || s._status === 'draft') return data
        const errors: { path: string; message: string }[] = []
        const fail = (path: string, message: string) => errors.push({ path, message })
        for (const field of [
          'title',
          'speaker',
          ...(s.historical ? [] : ['period', 'affiliation', 'position', 'bio']),
        ]) {
          if (!s[field]?.trim()) fail(field, 'Required for publication.')
        }
        if (!s.historical && !s.portrait && !s.photo?.trim())
          fail('portrait', 'Upload a photo or enter a photo URL.')
        for (const field of ['online', 'profile', 'photo']) {
          if (
            s[field] &&
            !(URL.canParse(s[field]) && new URL(s[field]).protocol === 'https:') &&
            !(field === 'photo' && s[field] === '/demo.svg')
          )
            fail(field, 'Use an HTTPS URL.')
        }
        if (!Number.isFinite(instant(s.day, '12:00')))
          fail('day', 'Enter a valid date in YYYY-MM-DD format.')
        if (s.historical) {
          if (
            s.day >= historicBefore ||
            (originalDoc?._status === 'published' && !originalDoc.historical)
          )
            fail('historical', 'Only verified legacy records qualify.')
        } else if (!s.venue?.trim() && !s.online)
          fail('venue', 'Add a venue or an online meeting URL.')
        if (!s.historical || s.start || s.end) {
          const start = instant(s.day, s.start),
            end = instant(s.day, s.end)
          if (!Number.isFinite(start)) fail('start', 'Use an unambiguous Madrid time (HH:mm).')
          if (!Number.isFinite(end) || end <= start)
            fail('end', 'Enter a later time on the same day (HH:mm).')
        }
        if (errors.length) throw new ValidationError({ collection: 'seminars', errors, req })
        return data
      },
    ],
  },
}
