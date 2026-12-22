import { events, settings, currentCall } from '@/content'
import { Card, EventClock, Mailing, Visit, seriesLabel } from '../shared'
import { OpenTarget } from '../controls'
export const metadata = {
  title: 'Seminars',
  description:
    'Upcoming PAPERSS seminars and the archive of past talks by PhD students and early-career researchers at Universidad Carlos III de Madrid.',
  alternates: { canonical: '/seminars' },
}
export default async function Seminars() {
  const [list, site, call] = await Promise.all([events(), settings(), currentCall()])
  const { programme, archive, cancelled, now } = list
  return (
    <>
      <EventClock {...list} />
      <section className="opening">
        <div>
          <p className="meta">{seriesLabel(call, 'Programme')}</p>
          <h1>Seminars</h1>
          <p>
            Join us in Getafe or online. All times are local to Madrid. Check the room and joining
            details for each seminar.
          </p>
        </div>
        <div className="block">
          <a className="link" href="#archive">
            Browse past seminars
          </a>
        </div>
      </section>
      {programme.map((s, i) => (
        <Card first={i === 0} s={s} now={now} key={s.id} />
      ))}
      {cancelled.map((s) => (
        <Card s={s} now={now} key={s.id} />
      ))}
      {programme.length === 0 && (
        <section className="split">
          <h2>Upcoming seminars</h2>
          <div className="block">
            <p>
              We’ll share the next dates with our mailing list. You can still explore previous talks
              below.
            </p>
            <a className="link" href="#mailing">
              Get the programme
            </a>
          </div>
        </section>
      )}
      <section id="archive">
        <h2>Past seminars</h2>
        {/* Each term folds. The most recent one starts open. */}
        {[...archive].map(([period, items], i) => (
          <details className="term" key={period} open={i === 0}>
            <summary>
              <h3 className="meta">{period}</h3>
            </summary>
            {items.map((s) => (
              <Card s={s} now={now} key={s.id} />
            ))}
          </details>
        ))}
        <OpenTarget />
      </section>
      <Mailing />
      <Visit site={site} title="Attending in person" />
    </>
  )
}
