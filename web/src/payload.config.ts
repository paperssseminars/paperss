import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { privateAccess, staff } from './cms/access'
import { seminars } from './cms/seminars'
import { applications } from './cms/applications'
import { instant, zone } from './schedule'

const baseDir = path.dirname(fileURLToPath(import.meta.url))
const globalsAccess = { read: staff, update: staff }
if (!process.env.PAYLOAD_SECRET) throw new Error('Set PAYLOAD_SECRET in .env')
const url = process.env.DATABASE_URL || 'file:./paperss.db'
if (!url.startsWith('file:')) throw new Error('Use a local SQLite database.')

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET,
  admin: {
    user: 'accounts',
    timezones: { defaultTimezone: zone, supportedTimezones: [{ label: 'Madrid', value: zone }] },
    importMap: { baseDir },
    meta: { titleSuffix: ' · PAPERSS' },
  },
  typescript: { outputFile: path.resolve(baseDir, 'payload-types.ts') },
  db: sqliteAdapter({ client: { url }, autoIncrement: true, busyTimeout: 5000 }),
  editor: lexicalEditor({
    features: ({ defaultFeatures }) =>
      defaultFeatures.filter((f) => !['upload', 'relationship', 'link'].includes(f.key)),
  }),
  graphQL: { disable: true },
  telemetry: false,
  collections: [
    seminars,
    applications,
    {
      slug: 'members',
      admin: { useAsTitle: 'name', defaultColumns: ['name', 'status', 'founder'] },
      access: privateAccess,
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'affiliation', type: 'text' },
        {
          name: 'status',
          type: 'select',
          required: true,
          options: ['Active', 'Former'],
          defaultValue: 'Active',
        },
        { name: 'founder', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      slug: 'accounts',
      auth: true,
      access: privateAccess,
      admin: {
        useAsTitle: 'email',
        group: 'Administration',
        description: 'Only grant access to organisers authorised to read private applications.',
      },
      fields: [],
    },
  ],
  globals: [
    {
      slug: 'call',
      label: 'Call for Papers',
      access: globalsAccess,
      fields: [
        {
          name: 'open',
          label: 'Accept applications',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Only this switch opens or closes submissions. Dates are advisory.',
          },
        },
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'richText', required: true },
        { name: 'requirements', type: 'richText', required: true },
        {
          name: 'deadlines',
          type: 'array',
          fields: [
            { name: 'label', type: 'text', required: true },
            {
              name: 'day',
              type: 'text',
              label: 'Suggested deadline (YYYY-MM-DD)',
              required: true,
              validate: (v: string | null | undefined) =>
                v && Number.isFinite(instant(v, '12:00')) ? true : 'Use YYYY-MM-DD.',
            },
          ],
        },
      ],
    },
    {
      slug: 'settings',
      label: 'General settings',
      access: globalsAccess,
      fields: [
        { name: 'email', type: 'email', required: true },
        { name: 'about', type: 'textarea', required: true },
        { name: 'venue', type: 'text', required: true },
        { name: 'attendance', type: 'textarea', required: true },
      ],
    },
  ],
})
