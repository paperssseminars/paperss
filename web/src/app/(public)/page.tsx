import { events, currentCall } from '@/content'
import type { Call } from '@/payload-types'
import { Card, EventClock, Deadline, seriesLabel, Mailing } from './shared'
import { Building } from './Building'

function Announcement({ call, now }: { call: Call; now: number }) {
  return (
    <>
      <h2>{call.title}</h2>
      <Deadline call={call} now={now} />
      <div className="actions">
        <a className="button solid" href="/call-for-papers#apply">
          Present your work
        </a>
      </div>
    </>
  )
}
export default async function Home() {
  const [list, call] = await Promise.all([events(), currentCall()])
  const next = list.programme[0]
  return (
    <>
      <EventClock {...list} />
      <section className="hero">
        <div className="lead">
          <div className="intro">
            <p className="meta">{seriesLabel(call)}</p>
            <h1>PAPERSS</h1>
            <p className="tagline">Pre- and Post-doctoral Empirical Research in Social Sciences</p>
            <p className="about-series">
              PhD students and early-career researchers share work in progress at Universidad Carlos
              III de Madrid, one paper at a time. <a href="/about">About the series</a>
            </p>
          </div>
          {next ? (
            <Card s={next} now={list.now} preview />
          ) : (
            <div className="block">
              {call.open ? (
                <Announcement call={call} now={list.now} />
              ) : (
                <>
                  <h2>Between seminars</h2>
                  <p>
                    We’re putting together the next programme. Join the mailing list to hear when we
                    announce the dates.
                  </p>
                  <div className="actions">
                    <a className="button solid" href="#mailing">
                      Join the mailing list
                    </a>
                    <a className="link" href="/seminars#archive">
                      Browse the archive
                    </a>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        <Building />
      </section>
      {next && call.open && (
        <section className="strip">
          <Announcement call={call} now={list.now} />
        </section>
      )}
      <Mailing />
    </>
  )
}
