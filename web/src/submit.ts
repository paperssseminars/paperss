import type { Payload } from 'payload'
import { proposal } from './proposal'

// This is the only public write. Never spread the original request into Payload.
export async function submit(payload: Payload, input: unknown) {
  const result = proposal.safeParse(input)
  if (!result.success)
    return {
      status: 422,
      message: 'Check the required fields, email addresses, preferences and abstract length.',
    }
  const call = await payload.findGlobal({ slug: 'call', depth: 0, overrideAccess: true })
  if (!call.open) return { status: 409, message: 'Submissions are closed.' }
  await payload.create({
    collection: 'applications',
    overrideAccess: true,
    depth: 0,
    data: {
      ...result.data,
      callTitle: call.title,
      submittedAt: new Date().toISOString(),
      status: 'Received',
    },
  })
  return { status: 201, message: 'Proposal received' }
}
