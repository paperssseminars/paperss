import { cms } from '@/content'
import { submit } from '@/submit'
export async function POST(request: Request) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json')
    return new Response(null, { status: 415 })
  const input = await request.json().catch(() => null)
  try {
    const { status, message } = await submit(await cms(), input)
    return Response.json({ message }, { status })
  } catch {
    return Response.json(
      { message: 'Unable to save the proposal. Please try again.' },
      { status: 500 },
    )
  }
}
