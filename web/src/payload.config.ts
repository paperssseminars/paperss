import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { resendAdapter } from '@payloadcms/email-resend'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { buildConfig } from 'payload'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { privateAccess, staff } from './cms/access'
import { seminars } from './cms/seminars'
import { applications } from './cms/applications'
import { media } from './cms/media'
import { environment } from './environment'
import { instant, zone } from './schedule'

const baseDir = path.dirname(fileURLToPath(import.meta.url))
const globalsAccess = { read: staff, update: staff }
const env = environment(process.env)

export default buildConfig({
  secret: env.secret,
  csrf: env.origins,
  admin: {
    user: 'accounts',
    timezones: { defaultTimezone: zone, supportedTimezones: [{ label: 'Madrid', value: zone }] },
    // Run npm run generate instead. Local dev has no Blob token and would drop its upload component.
    importMap: { baseDir, autoGenerate: false },
    meta: { titleSuffix: ' · PAPERSS' },
  },
  typescript: { outputFile: path.resolve(baseDir, 'payload-types.ts'), autoGenerate: false },
  // SQLite is for local work and tests. Postgres only changes through reviewed migrations.
  db: env.sqlite
    ? sqliteAdapter({ client: { url: env.url }, autoIncrement: true, busyTimeout: 5000 })
    : postgresAdapter({
        pool: { connectionString: env.url },
        push: false,
        migrationDir: path.resolve(baseDir, 'migrations'),
      }),
  storage: [
    vercelBlobStorage({
      // Photos are public, so visitors load them straight from Blob.
      collections: { media: { disablePayloadAccessControl: true } },
      token: env.blobToken,
      clientUploads: true,
    }),
  ],
  // Without a key Payload only logs emails, so the first deploy can precede the domain.
  ...(env.resendKey && {
    email: resendAdapter({
      defaultFromAddress: 'no-reply@auth.paperss.org',
      defaultFromName: 'PAPERSS',
      apiKey: env.resendKey,
    }),
  }),
  editor: lexicalEditor({
    features: ({ defaultFeatures }) =>
      defaultFeatures.filter((f) => !['upload', 'relationship', 'link'].includes(f.key)),
  }),
  graphQL: { disable: true },
  telemetry: false,
  collections: [
    seminars,
    applications,
    media(env.mediaDir),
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
        // Optional profile. Anything filled in here opens from the member's name on the About page.
        { name: 'bio', type: 'textarea', label: 'Short biography' },
        {
          name: 'portrait',
          type: 'upload',
          relationTo: 'media',
          label: 'Photo',
          admin: { description: 'Shown as a square on the About page.' },
        },
        {
          name: 'website',
          type: 'text',
          label: 'Personal website (HTTPS)',
          validate: (v: string | null | undefined) =>
            !v || (URL.canParse(v) && new URL(v).protocol === 'https:')
              ? true
              : 'Use an HTTPS URL.',
        },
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
