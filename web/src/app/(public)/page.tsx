import { events, currentCall } from '@/content'
import type { Call } from '@/payload-types'
import { Card, EventClock, Deadline, seriesLabel } from './shared'
import { Building } from './Building'

function Announcement({ call, now }: { call: Call; now: number }) {
  return (
    <>
      <h2>{call.title}</h2>
      <Deadline call={call} now={now} />
      <a className="link" href="/call-for-papers">
        Present your work
      </a>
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
            <p className="tagline">Research seminars in empirical social sciences</p>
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
      <section className="split about-series">
        <h2 className="meta">About the series</h2>
        <div className="block">
          <p className="blurb">
            At Universidad Carlos III de Madrid, PhD students and early-career researchers share
            work in progress. Each session focuses on one paper, giving the speaker time to test an
            argument and hear what others would change before the next draft.
          </p>
          <div className="actions">
            <a className="link" href="/seminars">
              See all seminars
            </a>
            <a className="link" href="/about">
              About PAPERSS
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
