import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdtemp, rm } from 'node:fs/promises'
import path from 'node:path'
import { setFlagsFromString } from 'node:v8'
import { runInNewContext } from 'node:vm'
import { instant, phase, schedule } from '../src/schedule'
import { proposal } from '../src/proposal'
import { rich } from '../src/cms/paragraph'
import { submit } from '../src/submit'
import { getPayload } from 'payload'
import type { Seminar } from '../src/payload-types'
import { environment } from '../src/environment'
import { testDatabase } from '../scripts/test-database.mjs'

const meeting = {
  title: 'Example',
  day: '2027-01-15',
  start: '12:30',
  end: '13:45',
  venue: 'Room A',
  online: 'https://example.org',
  speaker: 'Example Speaker',
  period: 'Spring 2027',
  affiliation: 'Example University',
  position: 'PhD',
  photo: 'https://example.org/photo.jpg',
  bio: 'A short bio.',
  _status: 'published' as const,
}
const person = {
  firstName: 'Test',
  lastName: 'Example',
  email: 'fiction@example.invalid',
  position: 'PhD',
  affiliation: 'Test',
}
const fields = {
  ...person,
  title: 'Test',
  abstract: 'word '.repeat(500),
  format: 'Online',
  semester: 'Spring',
  months: ['May'],
  coauthors: [],
}

test('Madrid times, daylight saving, automatic archive and cancellation', () => {
  const s: Seminar = { ...meeting, id: 1, createdAt: '', updatedAt: '' }
  const start = Date.parse('2027-01-15T11:30Z'),
    end = Date.parse('2027-01-15T12:45Z')
  assert.equal(instant('2027-07-15', '12:30'), Date.parse('2027-07-15T10:30Z'))
  assert.ok(Number.isNaN(instant('2027-03-28', '02:30')))
  assert.ok(Number.isNaN(instant('2027-10-31', '02:30')))
  assert.equal(phase(s, start - 1), 'Upcoming')
  assert.equal(phase(s, start), 'Live now')
  assert.equal(phase(s, end - 1), 'Live now')
  assert.equal(phase(s, end), 'Past seminar')
  const list = schedule([s, { ...s, id: 2, cancelled: true }], end)
  assert.equal(list.programme.length, 0)
  assert.deepEqual(list.archive.get(s.period!), [s])
  assert.equal(list.cancelled[0].id, 2)
})
test('abstract boundaries, complete co-authors and mutually exclusive month choices', () => {
  for (const n of [499, 500, 700, 701])
    assert.equal(
      proposal.safeParse({ ...fields, abstract: 'word\n '.repeat(n) }).success,
      n === 500 || n === 700,
    )
  for (const months of [[], ['May', 'No preference'], ['June']])
    assert.equal(proposal.safeParse({ ...fields, months }).success, false)
  assert.equal(proposal.safeParse({ ...fields, coauthors: [{}] }).success, false)
  assert.equal(
    proposal.safeParse({ ...fields, coauthors: [person, person], months: ['October', 'May'] })
      .success,
    true,
  )
})

test('production settings never fall back to the local disk', () => {
  const secret = { PAYLOAD_SECRET: 'x' }
  const live = { ...secret, NODE_ENV: 'production', DATABASE_URL: 'postgresql://db.example/x' }
  assert.throws(() => environment({}), /PAYLOAD_SECRET/)
  assert.throws(() => environment({ ...secret, NODE_ENV: 'production' }), /DATABASE_URL/)
  assert.throws(
    () => environment({ ...secret, VERCEL: '1', DATABASE_URL: 'file:./x.db' }),
    /Postgres/,
  )
  assert.throws(() => environment({ ...secret, DATABASE_URL: 'mysql://x' }), /must start with/)
  assert.throws(() => environment(live), /BLOB_READ_WRITE_TOKEN/)
  const env = environment({
    ...live,
    BLOB_READ_WRITE_TOKEN: 'token',
    VERCEL_PROJECT_PRODUCTION_URL: 'paperss.org',
    VERCEL_URL: 'paperss.org',
  })
  assert.equal(env.sqlite, false)
  assert.equal(env.resendKey, undefined)
  assert.deepEqual(env.origins, ['https://paperss.org'])
  const local = environment(secret)
  assert.equal(local.sqlite, true)
  assert.deepEqual(local.origins, [])
  assert.equal(local.mediaDir, path.resolve('media'))
})

test('Payload integration on an isolated local database', async (t) => {
  const dir = await mkdtemp(path.resolve('.test-'))
  process.env.DATABASE_URL = testDatabase(dir, 'isolated.db')
  process.env.VERCEL_PROJECT_PRODUCTION_URL = 'paperss.org'
  const { default: config } = await import('../src/payload.config')
  const cms = await getPayload({ config })
  t.after(async () => {
    // Windows cannot delete an open file. Payload leaves the SQLite client open, and the
    // driver only releases the file once its statements have been garbage collected.
    const { client } = cms.db as unknown as { client?: { close(): void } }
    await cms.destroy()
    client?.close()
    setFlagsFromString('--expose-gc')
    runInNewContext('gc')()
    await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  })
  const admin = { overrideAccess: true } as const
  const account = await cms.create({
    ...admin,
    collection: 'accounts',
    data: { email: 'test@example.invalid', password: randomUUID() },
  })
  const staff = { overrideAccess: false, user: { ...account, collection: 'accounts' as const } }
  await t.test(
    'organisers can save incomplete drafts, publication requires complete data',
    async () => {
      const draft = await cms.create({
        ...staff,
        collection: 'seminars',
        draft: true,
        data: { title: 'Incomplete' },
      })
      assert.equal(draft._status, 'draft')
      for (const partial of [
        { photo: '' },
        { venue: '', online: '' },
        { end: '12:30' },
        { historical: true },
        { online: 'javascript:alert(1)' },
        { bio: '' },
      ]) {
        await assert.rejects(
          cms.create({ ...staff, collection: 'seminars', data: { ...meeting, ...partial } }),
          { status: 400 },
        )
      }
      const live = await cms.create({ ...staff, collection: 'seminars', data: meeting })
      await cms.update({
        ...staff,
        collection: 'seminars',
        id: live.id,
        draft: true,
        data: { _status: 'draft', venue: 'Room B', bio: '' },
      })
      const visible = await cms.find({
        ...admin,
        collection: 'seminars',
        draft: false,
        where: { _status: { equals: 'published' } },
      })
      assert.equal(visible.totalDocs, 1)
      assert.equal(visible.docs[0].venue, 'Room A')
      const revised = await cms.update({
        ...staff,
        collection: 'seminars',
        id: live.id,
        data: { ...meeting, venue: 'Room B' },
      })
      assert.equal(revised.id, live.id)
      assert.equal(revised.venue, 'Room B')
      const old = await cms.create({
        ...staff,
        collection: 'seminars',
        data: {
          _status: 'published',
          historical: true,
          day: '2025-01-02',
          speaker: 'Test speaker',
          title: 'Historical',
        },
      })
      assert.equal(phase(old, Date.now()), 'Past seminar')
    },
  )
  await t.test('uploaded photos are images, public as files and private as records', async () => {
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
      'base64',
    )
    const file = { name: 'speaker.png', mimetype: 'image/png', data: png, size: png.length }
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')
    await assert.rejects(
      cms.create({
        ...staff,
        collection: 'media',
        data: { alt: 'Vector' },
        file: { name: 'x.svg', mimetype: 'image/svg+xml', data: svg, size: svg.length },
      }),
      { status: 400 },
    )
    await assert.rejects(cms.find({ collection: 'media', overrideAccess: false }), { status: 403 })
    const portrait = await cms.create({
      ...staff,
      collection: 'media',
      data: { alt: 'Example speaker' },
      file,
    })
    const live = await cms.create({
      ...staff,
      collection: 'seminars',
      data: { ...meeting, photo: '', portrait: portrait.id },
    })
    const { events } = await import('../src/content')
    const shown = (await events()).programme.find((s) => s.id === live.id)
    assert.ok(shown?.portrait && typeof shown.portrait === 'object')
    assert.equal(shown.portrait.alt, 'Example speaker')
    assert.ok(shown.portrait.url)
    await cms.delete({ ...staff, collection: 'media', id: portrait.id })
  })
  await t.test('password reset emails carry an absolute link to the public site', async () => {
    const sent: { html?: unknown; to?: unknown }[] = []
    const { sendEmail } = cms.email
    cms.email.sendEmail = async (message) => void sent.push(message)
    const other = 'other@example.invalid'
    await cms.create({
      ...admin,
      collection: 'accounts',
      data: { email: other, password: randomUUID() },
    })
    for (const [host, email] of [
      ['paperss.org', 'test@example.invalid'],
      ['attacker.example', other],
    ])
      await cms.forgotPassword({
        collection: 'accounts',
        data: { email },
        req: { url: 'https://' + host + '/api', headers: new Headers({ host }) },
      })
    cms.email.sendEmail = sendEmail
    assert.equal(sent.length, 2)
    assert.match(String(sent[0].html), /href="https:\/\/paperss\.org\/admin\/reset\//)
    assert.doesNotMatch(String(sent[1].html), /attacker\.example/)
  })
  await t.test('access, open switch, private review and immutable snapshot', async () => {
    for (const collection of ['applications', 'accounts', 'seminars', 'members'] as const)
      await assert.rejects(cms.find({ collection, overrideAccess: false }), { status: 403 })
    const data = rich('Example')
    await cms.updateGlobal({
      ...staff,
      slug: 'call',
      data: {
        open: true,
        title: 'Original',
        description: data,
        requirements: data,
        deadlines: [{ label: 'Old', day: '2020-01-01' }],
      },
    })
    assert.equal((await submit(cms, { ...fields, abstract: 'Too short' })).status, 422)
    assert.equal(
      (
        await submit(cms, {
          ...fields,
          coauthors: [person],
          status: 'Accepted',
          notes: 'fake',
          callTitle: 'Wrong',
        })
      ).status,
      201,
    )
    const [app] = (await cms.find({ ...staff, collection: 'applications' })).docs
    assert.equal(app.callTitle, 'Original')
    assert.equal(app.status, 'Received')
    assert.ok(!app.notes)
    assert.equal(app.coauthors?.length, 1)
    await cms.updateGlobal({ ...staff, slug: 'call', data: { open: false, title: 'New' } })
    assert.equal((await submit(cms, fields)).status, 409)
    const before = await cms.count({ ...staff, collection: 'seminars' })
    const result = await cms.update({
      ...staff,
      collection: 'applications',
      id: app.id,
      data: { callTitle: 'Wrong', submittedAt: '2000-01-01', status: 'Accepted', notes: 'Private' },
    })
    assert.equal(result.callTitle, 'Original')
    assert.equal(result.submittedAt, app.submittedAt)
    assert.equal(result.notes, 'Private')
    assert.equal(result.status, 'Accepted')
    assert.equal(
      (await cms.count({ ...staff, collection: 'seminars' })).totalDocs,
      before.totalDocs,
    )
  })
})
