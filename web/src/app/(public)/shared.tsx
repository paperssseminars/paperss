import { DateTime } from 'luxon'
import { displayDay, instant, phase, zone } from '@/schedule'
import type { Call, Seminar, Setting } from '@/payload-types'
import { Clock, Copy } from './controls'

export function seriesLabel(call: Call, label = 'Seminar series') {
  const edition = call.title?.match(/\b(20\d\d)[/–-](\d{2,4})\b/)
  return edition ? label + '  /  ' + edition[1] + '–' + edition[2] : label
}
export function fullDate(day: string, weekday = false) {
  return DateTime.fromISO(day, { zone })
    .setLocale('en-GB')
    .toFormat(weekday ? 'cccc d LLLL yyyy' : 'd LLLL yyyy')
}
export function nextDeadline(call: Call, now: number) {
  const today = DateTime.fromMillis(now, { zone }).toISODate()!
  return call.deadlines?.filter((d) => d.day >= today).sort((a, b) => a.day.localeCompare(b.day))[0]
}
export function Deadline({ call, now }: { call: Call; now: number }) {
  const deadline = nextDeadline(call, now)
  if (!deadline) return <p>Submissions are open.</p>
  return (
    <p>
      {deadline.label} · Suggested deadline{' '}
      <time dateTime={deadline.day}>{fullDate(deadline.day)}</time>.
    </p>
  )
}
export function EventClock({ programme, now }: { programme: Seminar[]; now: number }) {
  const changes = programme
    .flatMap((s) => [instant(s.day, s.start!), instant(s.day, s.end!)])
    .filter((t) => t > now)
  return <Clock next={changes.length ? Math.min(...changes) : null} />
}
export function Visit({ site, title }: { site: Setting; title: string }) {
  return (
    <section className="split compact">
      <h2>{title}</h2>
      <div className="block">
        <p className="place">{site.venue}</p>
        <p>{site.attendance} Check the programme for the room and start time before you travel.</p>
        <div className="actions">
          <a
            className="link"
            href={
              'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(site.venue)
            }
          >
            View on a map
          </a>
          <a className="link" href={'mailto:' + site.email + '?subject=Seminar%20attendance'}>
            Request a visit by email
          </a>
        </div>
      </div>
    </section>
  )
}
function Abstract({ text }: { text?: string | null }) {
  if (!text) return null
  return (
    <details className="abstract">
      <summary>
        <span>Read abstract</span>
        <span>Hide abstract</span>
      </summary>
      <p className="multiline">{text}</p>
    </details>
  )
}
function photo(s: Seminar) {
  if (s.portrait && typeof s.portrait === 'object' && s.portrait.url)
    return { src: s.portrait.url, alt: s.portrait.alt }
  return s.photo ? { src: s.photo, alt: s.speaker } : null
}
function Bio({ s, named = false }: { s: Seminar; named?: boolean }) {
  const image = photo(s)
  if (!named && !image && !s.position && !s.bio && !s.profile) return null
  return (
    <div className="profile">
      {image && <img {...image} width={156} referrerPolicy="no-referrer" />}
      <div className="block">
        {named && (
          <p>
            <strong>{s.speaker}</strong>
          </p>
        )}
        {s.position && <p>{s.position}</p>}
        {s.bio && <p className="multiline">{s.bio}</p>}
        {s.profile && (
          <a className="link" href={s.profile}>
            Speaker profile
          </a>
        )}
      </div>
    </div>
  )
}
function Past({ s }: { s: Seminar }) {
  const extra =
    s.start || photo(s) || s.position || s.bio || s.profile || s.coauthors || s.abstract || s.venue
  const row = (
    <>
      <a
        className="permalink"
        href={'/seminars#seminar-' + s.id}
        aria-label={'Permanent link to ' + s.title}
      >
        <time dateTime={s.day}>{displayDay(s.day)}</time>
      </a>
      <span className="paper-name">{s.title}</span>
      <span>
        {s.speaker}
        {s.affiliation && <small>{s.affiliation}</small>}
      </span>
    </>
  )
  return (
    <article className="archive-row" id={'seminar-' + s.id}>
      {extra ? (
        <details>
          <summary className="entry">{row}</summary>
          <div className="extra block">
            <Bio s={s} />
            {s.coauthors && <p>Co-authors · {s.coauthors}</p>}
            {s.start && s.end && (
              <p>
                {s.start}–{s.end} Madrid
              </p>
            )}
            {s.venue && <p>{s.venue}</p>}
            <Abstract text={s.abstract} />
          </div>
        </details>
      ) : (
        <div className="entry">{row}</div>
      )}
    </article>
  )
}
function Venue({ s }: { s: Seminar }) {
  return (
    <div className="venue">
      {s.start && s.end && (
        <div>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="8" />
            <path d="M10 4v6l4 2" />
          </svg>
          {s.start}–{s.end} Madrid
        </div>
      )}
      {s.venue && (
        <div>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="8" r="2" />
            <path d="M10 19Q3 12 3 8a7 7 0 1 1 14 0q0 4-7 11Z" />
          </svg>
          {s.venue}
        </div>
      )}
    </div>
  )
}
export function Card({
  s,
  now,
  preview = false,
  first = false,
}: {
  s: Seminar
  now: number
  preview?: boolean
  first?: boolean
}) {
  const state = phase(s, now)
  if (state === 'Past seminar') return <Past s={s} />
  const cancelled = state === 'Cancelled'
  const path = '/seminars#seminar-' + s.id
  const date = fullDate(s.day, true)
  const announcement = [
    cancelled ? 'Cancelled' : null,
    s.title,
    s.speaker,
    date,
    s.start && s.end ? s.start + '–' + s.end + ' Madrid' : null,
    s.venue,
  ]
    .filter(Boolean)
    .join(' · ')
  const label = state === 'Upcoming' && (preview || first) ? 'Next seminar' : state
  return (
    <article className={preview ? 'preview' : 'feature'} id={'seminar-' + s.id} data-state={state}>
      <div className="event">
        <div className="date">
          <span className="meta tag">{label}</span>
          <time dateTime={s.day}>{date}</time>
        </div>
        <h2>{s.title}</h2>
        <p>
          <strong>{s.speaker}</strong>
          {s.affiliation && ' · ' + s.affiliation}
        </p>
        {!preview && s.coauthors && <p>Co-authors · {s.coauthors}</p>}
        {cancelled ? (
          <p className="notice">
            This seminar has been cancelled. We’re sorry for the change of plans. Please check the
            programme for other talks.
          </p>
        ) : (
          <>
            <Venue s={s} />
            <div className="actions">
              {s.online && (
                <a className="button solid" href={s.online}>
                  Join online
                </a>
              )}
              {preview && (
                <a className="link" href={path}>
                  View in programme
                </a>
              )}
              {preview && <Abstract text={s.abstract} />}
            </div>
          </>
        )}
        {!preview && <Abstract text={s.abstract} />}
        {!preview && <Copy path={path} text={announcement} />}
      </div>
      {!preview && (
        <aside className="block speaker">
          <p className="meta">Speaker</p>
          <Bio s={s} named />
        </aside>
      )}
    </article>
  )
}
