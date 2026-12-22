import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { schedule } from './schedule'

export const cms = cache(() => getPayload({ config }))
const read = { overrideAccess: true, depth: 0 } as const
export const settings = cache(async () => (await cms()).findGlobal({ ...read, slug: 'settings' }))
export const currentCall = cache(async () => (await cms()).findGlobal({ ...read, slug: 'call' }))
export async function events() {
  const { docs } = await (
    await cms()
  ).find({
    ...read,
    depth: 1, // Loads the uploaded photo, not just its ID.
    collection: 'seminars',
    pagination: false,
    draft: false,
    where: { _status: { equals: 'published' } },
  })
  const now = Date.now()
  return { ...schedule(docs, now), now }
}
export async function organisers() {
  return (
    await (
      await cms()
    ).find({
      ...read,
      depth: 1, // Loads the uploaded photo, not just its ID.
      collection: 'members',
      pagination: false,
      sort: 'name',
    })
  ).docs
}
