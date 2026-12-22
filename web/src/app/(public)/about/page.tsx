import { organisers, settings } from '@/content'
import type { Member } from '@/payload-types'
import { Mailing, Visit } from '../shared'
export const metadata = {
  title: 'About',
  description:
    'About PAPERSS, a seminar series for PhD students and early-career researchers in the social sciences at Universidad Carlos III de Madrid, and the people who run it.',
  alternates: { canonical: '/about' },
}
function People({
  title,
  members,
  children,
}: {
  title: string
  members: Member[]
  children?: React.ReactNode
}) {
  if (!members.length) return null
  return (
    <section className="people block">
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      <ul className="members">
        {members.map((m) => {
          const head = (
            <>
              <strong>{m.name}</strong>
              {m.affiliation && <p>{m.affiliation}</p>}
              {m.founder && <span className="meta">Founder</span>}
            </>
          )
          const photo =
            m.portrait && typeof m.portrait === 'object' && m.portrait.url
              ? { src: m.portrait.url, alt: m.portrait.alt }
              : null
          if (!m.bio && !photo && !m.website) return <li key={m.id}>{head}</li>
          // Members with a profile open like a past seminar, across the whole row.
          return (
            <li key={m.id}>
              <details>
                <summary>{head}</summary>
                <div className="profile">
                  {photo && <img {...photo} width={120} />}
                  <div className="block">
                    {m.bio && <p className="multiline">{m.bio}</p>}
                    {m.website && (
                      <a className="link" href={m.website}>
                        Personal website
                      </a>
                    )}
                  </div>
                </div>
              </details>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
export default async function About() {
  const [members, site] = await Promise.all([organisers(), settings()])
  return (
    <>
      <section className="opening">
        <div>
          <p className="meta">Getafe, Madrid / Since 2024</p>
          <h1>About PAPERSS</h1>
          <p>
            PAPERSS stands for Pre- and Post-doctoral Empirical Research in Social Sciences. It
            gives PhD students and early-career scholars a place to present their research and take
            part in academic discussion.
          </p>
        </div>
        <div className="actions">
          <a className="link" href="/seminars">
            Explore the programme
          </a>
          <a className="link" href="/call-for-papers">
            Read the call for papers
          </a>
        </div>
      </section>
      <section className="split compact">
        <h2>Why we meet</h2>
        <div className="block">
          <p>
            Early-career scholars often have few opportunities to take the time to present their
            work in front of an audience of peers. The PAPERSS seminars provide a platform for young
            researchers to do so, while connecting them with experts in their field.
          </p>
          <p>
            During every session, the speaker gets 40 minutes to present. Then, they receive
            high-quality feedback from a junior and senior discussant, and take questions from the
            audience. We finish each session with an informal lunch with the PhD cohort in Getafe.
          </p>
        </div>
      </section>
      <section className="split compact">
        <h2>What we discuss</h2>
        <div className="block">
          <p>
            We take a broad view of social science research, with a particular focus on political
            science and sociology, the main disciplines in our department. We mostly discuss
            quantitative work, but we also appreciate qualitative research.
          </p>
          <p>
            The seminars are open to any and all early-career scholars in the social sciences. We
            particularly encourage those with links to Spain to apply, and give priority to PhD
            students from UC3M and other Spanish universities.
          </p>
        </div>
      </section>
      <section className="split compact">
        <h2>Who we are</h2>
        <div className="block">
          <p>{site.about}</p>
          <p>
            We read proposals, work with speakers to schedule their talks and welcome visitors to
            the seminars. Write to us at <a href={'mailto:' + site.email}>{site.email}</a>.
          </p>
          <People title="Current board" members={members.filter((m) => m.status === 'Active')} />
          <People title="Former members" members={members.filter((m) => m.status === 'Former')}>
            We thank the organisers of earlier editions for reading proposals, inviting speakers and
            making time for discussion after every talk.
          </People>
        </div>
      </section>
      <Mailing />
      <Visit site={site} title="Visit us" />
    </>
  )
}
