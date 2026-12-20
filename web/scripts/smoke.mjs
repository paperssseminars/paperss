import { execFileSync, spawn } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { setTimeout as delay } from 'node:timers/promises'
import path from 'node:path'
import assert from 'node:assert/strict'

// Build first. Both the seed and the server use a fresh database and secret.
const dir = await mkdtemp(path.resolve('.test-'))
const env = {
  ...process.env,
  DATABASE_URL: 'file:' + path.join(dir, 'check.db'),
  PAYLOAD_SECRET: randomUUID(),
  NODE_ENV: 'development',
}
const socket = createServer().listen(0, '127.0.0.1')
await once(socket, 'listening')
const { port } = socket.address()
socket.close()
await once(socket, 'close')
const base = 'http://127.0.0.1:' + port
let server
try {
  execFileSync(process.execPath, ['--import', 'tsx', 'scripts/seed.ts'], { env, stdio: 'inherit' })
  server = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)],
    { env: { ...env, NODE_ENV: 'production' }, stdio: 'inherit' },
  )
  for (let i = 0; i < 100; i++) {
    try {
      await fetch(base + '/')
      break
    } catch {
      await delay(100)
    }
  }
  let cookie = ''
  async function request(
    url,
    status = 200,
    body,
    authenticated = false,
    method = body ? 'POST' : 'GET',
  ) {
    const headers = { 'Content-Type': 'application/json' }
    if (authenticated) headers.cookie = cookie
    const response = await fetch(base + url, { method, headers, body: JSON.stringify(body) })
    assert.equal(response.status, status, url)
    if (url.endsWith('first-register')) cookie = response.headers.get('set-cookie').split(';')[0]
    return response.text()
  }
  const page = async (url, auth = false) =>
    (await request(url, 200, undefined, auth)).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
  assert.match(await page('/'), /How neighbourhoods/)
  assert.match(await page('/seminars'), /Jaime Bordel/)
  assert.match(await page('/about'), /Demo organiser/)
  assert.match(await page('/call-for-papers'), /Submit a proposal/)
  await request('/api/accounts/first-register', 200, {
    email: 'demo@example.invalid',
    password: randomUUID(),
  })
  assert.match(await page('/admin', true), /Dashboard/)
  assert.match(await page('/admin/collections/applications', true), /Applications/)
  assert.match(await page('/admin/globals/call', true), /Call for Papers/)
  const input = {
    firstName: 'Test',
    lastName: 'Example',
    email: 'fiction@example.invalid',
    position: 'PhD',
    affiliation: 'Test',
    title: 'Private test proposal',
    abstract: 'word '.repeat(500),
    format: 'Online',
    semester: 'Spring',
    months: ['May'],
    coauthors: [],
  }
  await request('/api/applications', 403)
  await request('/api/applications', 403, input)
  await request('/submit', 422, { ...input, abstract: 'short' })
  if (process.argv.includes('--ui')) {
    const { checkUI } = await import('./ui.mjs')
    await checkUI(base, input)
  } else await request('/submit', 201, input)
  const inbox = JSON.parse(await request('/api/applications', 200, undefined, true))
  assert.equal(inbox.totalDocs, 1)
  assert.equal(inbox.docs[0].status, 'Received')
  await request('/api/globals/call', 200, { open: false }, true)
  await request('/submit', 409, input)
  assert.doesNotMatch(await page('/call-for-papers'), /Submit a proposal/)
  const { docs } = JSON.parse(await request('/api/seminars', 200, undefined, true))
  const demo = docs.find((doc) => !doc.historical)
  const anchor = 'id="seminar-' + demo.id + '"'
  assert.ok((await page('/seminars')).includes(anchor))
  await request(
    '/api/seminars/' + demo.id,
    200,
    { cancelled: true, _status: 'published' },
    true,
    'PATCH',
  )
  const cancelled = await request('/seminars')
  assert.ok(cancelled.includes(anchor))
  assert.match(cancelled, /Cancelled/)
  assert.doesNotMatch(
    cancelled,
    /example.org\/meeting|Private test proposal|fiction@example.invalid/,
  )
  assert.doesNotMatch(await page('/'), /How neighbourhoods/)
  await request(
    '/api/seminars/' + demo.id,
    200,
    {
      cancelled: false,
      day: '2026-01-15',
      _status: 'published',
    },
    true,
    'PATCH',
  )
  const past = await request('/seminars')
  assert.ok(past.indexOf(anchor) > past.indexOf('id="archive"'))
  assert.doesNotMatch(past, /example.org\/meeting/)
  if (process.argv.includes('--ui')) {
    const { checkArchive } = await import('./ui.mjs')
    await checkArchive(base, demo.id)
  }
  console.log('HTTP checks passed.')
} finally {
  if (server && server.exitCode === null && server.signalCode === null) {
    const exit = once(server, 'exit')
    server.kill()
    await exit
  }
  await rm(dir, { recursive: true, force: true })
}
