import { z } from 'zod'

export const semesters = ['Fall', 'Spring', 'No preference'] as const
export const months = [
  'October',
  'November',
  'December',
  'January',
  'February',
  'March',
  'April',
  'May',
  'No preference',
] as const
export const formats = ['In person', 'Online', 'Both', 'No preference'] as const
export const personLabels = {
  firstName: 'First name',
  lastName: 'Last name',
  email: 'Email',
  affiliation: 'Affiliation',
  position: 'Academic position',
}

export const wordCount = (value: string) => value.match(/\S+/gu)?.length ?? 0
const short = z.string().trim().min(1).max(300)
const person = z.object({
  firstName: short,
  lastName: short,
  affiliation: short,
  position: short,
  email: z.string().trim().max(254).pipe(z.email()),
})
export const proposal = person.extend({
  title: z.string().trim().min(1).max(1000),
  abstract: z
    .string()
    .trim()
    .max(50000)
    .refine((s) => wordCount(s) >= 500 && wordCount(s) <= 700, 'Use 500–700 words.'),
  coauthors: z.array(person),
  semester: z.enum(semesters),
  months: z
    .array(z.enum(months))
    .min(1)
    .refine(
      (list) =>
        new Set(list).size === list.length &&
        (!list.includes('No preference') || list.length === 1),
      'Choose specific months or no preference.',
    ),
  format: z.enum(formats),
})
