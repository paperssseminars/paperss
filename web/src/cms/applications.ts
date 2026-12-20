import type { CollectionConfig, Field } from 'payload'
import { privateAccess } from './access'
import { formats, months, personLabels, semesters } from '../proposal'

const person = (): Field[] =>
  Object.entries(personLabels).map(([name, label]) =>
    name === 'email'
      ? { name, label, type: 'email', required: true }
      : { name, label, type: 'text', required: true },
  )
const submitted: Field[] = [
  ...person(),
  { name: 'title', type: 'text', label: 'Provisional title', required: true },
  { name: 'abstract', type: 'textarea', required: true },
  { name: 'coauthors', type: 'array', fields: person() },
  { name: 'semester', type: 'select', options: [...semesters], required: true },
  { name: 'months', type: 'select', options: [...months], hasMany: true, required: true },
  { name: 'format', type: 'select', options: [...formats], required: true },
  { name: 'callTitle', type: 'text', required: true },
  {
    name: 'submittedAt',
    type: 'date',
    required: true,
    admin: { date: { pickerAppearance: 'dayAndTime' } },
  },
]
export const applications: CollectionConfig = {
  slug: 'applications',
  disableDuplicate: true,
  access: { ...privateAccess, create: () => false },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'callTitle', 'submittedAt', 'status'],
    description: 'Private. Changing the status does not send an email or create a seminar.',
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'Received',
      options: ['Received', 'Under review', 'Accepted', 'Rejected', 'Deferred'],
    },
    { name: 'notes', label: 'Internal notes', type: 'textarea' },
    ...submitted.map(
      (field) =>
        ({
          ...field,
          admin: { ...field.admin, readOnly: true },
          access: { update: () => false },
        }) as Field,
    ),
  ],
}
