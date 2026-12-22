import { cms } from '@/content'
import { details, pdf, png } from '@/poster/render'

// /poster/<id>?format=png|pdf&download
// Published seminars are public. Drafts need a signed-in organiser.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const url = new URL(request.url)
  const format = url.searchParams.get('format') === 'pdf' ? 'pdf' : 'png'
  if (!/^\d+$/.test(id)) return new Response('Not found', { status: 404 })
  const payload = await cms()
  const { user } = await payload.auth({ headers: request.headers })
  const s = await payload
    .findByID({ collection: 'seminars', id, depth: 1, draft: !!user, overrideAccess: true })
    .catch(() => null)
  if (!s || (!user && s._status !== 'published')) return new Response('Not found', { status: 404 })

  const d = await details(s, url.origin)
  const image = await png(d)
  const name = `paperss-seminar-${s.day}.${format}`
  return new Response(new Uint8Array(format === 'pdf' ? await pdf(image, d) : image), {
    headers: {
      'Content-Type': format === 'pdf' ? 'application/pdf' : 'image/png',
      'Content-Disposition': `${url.searchParams.has('download') ? 'attachment' : 'inline'}; filename="${name}"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
