import { RichText } from '@payloadcms/richtext-lexical/react'
import { currentCall, settings } from '@/content'
import { Deadline, fullDate, nextDeadline, seriesLabel, Mailing } from '../shared'
import { Print } from '../controls'
import { ApplicationForm } from './form'
export const metadata = {
  title: 'Call for Papers',
  description:
    'Apply to present your work in progress at PAPERSS, the seminar series for PhD students and early-career researchers at Universidad Carlos III de Madrid.',
  alternates: { canonical: '/call-for-papers' },
}
export default async function CallPage() {
  const [call, site] = await Promise.all([currentCall(), settings()])
  const title = call.title?.replace(/\s+20\d\d[/–-]\d{2,4}$/, '') || 'Call for Papers'
  const now = Date.now()
  const next = nextDeadline(call, now)
  return (
    <>
      <section className="opening">
        <div>
          <p className="meta">{seriesLabel(call)}</p>
          <h1>{title}</h1>
          <p>
            Would you like feedback on a paper in progress? Present your research at PAPERSS and
            discuss your next draft with fellow social scientists.
          </p>
        </div>
        <div className="block">
          <div className="actions">
            {call.open && (
              <a className="button solid" href="#apply">
                Submit a proposal
              </a>
            )}
            <Print />
          </div>
          {call.open && (
            <div className="deadline">
              <Deadline call={call} now={now} />
            </div>
          )}
        </div>
      </section>
      {!call.open && (
        <section className="notice block">
          <h2>Submissions are closed</h2>
          <p>
            We’re no longer accepting proposals for this call. Join the mailing list to hear about
            the next one.
          </p>
          <p>
            Questions? Write to <a href={'mailto:' + site.email}>{site.email}</a>.
          </p>
          <a className="link" href="#mailing">
            Join the mailing list
          </a>
        </section>
      )}
      <section className="split compact">
        <h2>About the call</h2>
        {call.description && <RichText data={call.description} />}
      </section>
      <section className="split compact">
        <h2>Who can apply?</h2>
        {call.requirements && <RichText data={call.requirements} />}
      </section>
      {call.open && (
        <section className="split compact" id="dates">
          <h2>When to apply</h2>
          <div className="block">
            <p>
              {next
                ? 'Aim for one of the dates below to give us time to schedule your talk. You can still apply after a date has passed as long as submissions are open.'
                : call.deadlines?.length
                  ? 'The suggested dates have passed, but you can still apply as long as submissions are open.'
                  : 'You can apply as long as submissions are open.'}
            </p>
            {!!call.deadlines?.length && (
              <dl className="schedule">
                {call.deadlines.map((d) => {
                  const state = !next || d.day < next.day ? 'Passed' : d === next && 'Next'
                  return (
                    <div key={d.id} data-state={state || undefined}>
                      <dt>{d.label}</dt>
                      <dd>
                        <time dateTime={d.day}>{fullDate(d.day)}</time>
                        {state && <span className="meta">{state}</span>}
                      </dd>
                    </div>
                  )
                })}
              </dl>
            )}
            <p>
              If we accept your proposal, we’ll reach out to settle on a date with you. We’ll also
              ask you for a short biography and a photograph for our website.
            </p>
            <p>
              Questions about your proposal? <a href={'mailto:' + site.email}>{site.email}</a>
            </p>
          </div>
        </section>
      )}
      {call.open && <ApplicationForm />}
      <Mailing />
    </>
  )
}
