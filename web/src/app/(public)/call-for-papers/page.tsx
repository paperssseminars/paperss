import { RichText } from '@payloadcms/richtext-lexical/react'
import { currentCall, settings } from '@/content'
import { Deadline, fullDate, seriesLabel } from '../shared'
import { Print } from '../controls'
import { ApplicationForm } from './form'
export const metadata = { title: 'Call for Papers' }
export default async function CallPage() {
  const [call, site] = await Promise.all([currentCall(), settings()])
  const title = call.title?.replace(/\s+20\d\d[/–-]\d{2,4}$/, '') || 'Call for Papers'
  return (
    <>
      <section className="opening">
        <div>
          <p className="meta">{seriesLabel(call)}</p>
          <h1>{title}</h1>
        </div>
        <div className="block">
          <p>
            Would you like feedback on a paper in progress? Present your research at PAPERSS and
            discuss your next draft with fellow social scientists.
          </p>
          <div className="actions">
            {call.open && (
              <a className="button solid" href="#apply">
                Submit a proposal
              </a>
            )}
            <Print />
          </div>
        </div>
      </section>
      {!call.open && (
        <section className="notice block">
          <h2>Submissions are closed</h2>
          <p>
            We’re no longer accepting proposals for this call. Join the mailing list to hear about
            the next one.
          </p>
          <a className="link" href="#mailing">
            Join the mailing list
          </a>
        </section>
      )}
      <section className="split">
        <h2>Who can apply?</h2>
        {call.requirements && <RichText data={call.requirements} />}
      </section>
      <section className="split">
        <h2>How it works</h2>
        {call.description && <RichText data={call.description} />}
      </section>
      <section className="split" id="dates">
        <h2>When to apply</h2>
        <div className="block">
          <p>
            We review proposals on a rolling basis. Aim for the dates below to give us time to
            schedule your talk. You can still apply after a date has passed as long as submissions
            are open.
          </p>
          {!!call.deadlines?.length && (
            <dl className="schedule">
              {call.deadlines.map((d) => (
                <div key={d.id}>
                  <dt>{d.label}</dt>
                  <dd>
                    <time dateTime={d.day}>{fullDate(d.day)}</time>
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <p>
            If we accept your proposal, we’ll agree a date with you and ask for a short biography
            and a photograph for the programme.
          </p>
          <p>
            Questions about your proposal? <a href={'mailto:' + site.email}>{site.email}</a>
          </p>
        </div>
      </section>
      {call.open && (
        <ApplicationForm>
          <Deadline call={call} now={Date.now()} />
        </ApplicationForm>
      )}
    </>
  )
}
