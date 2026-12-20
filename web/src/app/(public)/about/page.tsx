import { organisers, settings } from '@/content'
import type { Member } from '@/payload-types'
import { Visit } from '../shared'
export const metadata = { title: 'About' }
function People({ members }: { members: Member[] }) {
  if (!members.length) return null
  return (
    <ul className="members">
      {members.map((m) => (
        <li key={m.id}>
          <h3>{m.name}</h3>
          {m.affiliation && <p>{m.affiliation}</p>}
          {m.founder && <span className="meta">Founder</span>}
        </li>
      ))}
    </ul>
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
        </div>
        <p>
          PAPERSS stands for Pre- and Post-doctoral Empirical Research in Social Sciences. It gives
          PhD students and early-career scholars a place to present their research and take part in
          academic discussion.
        </p>
      </section>
      <section className="split">
        <h2>Why we meet</h2>
        <div className="block">
          <p className="standfirst">
            A draft is still open to change. That’s when a good question can make the biggest
            difference.
          </p>
          <p>
            Each seminar is about one paper. The speaker presents for about 40 minutes, then takes
            questions from the audience. A speaker might need a fresh reading of a finding, advice
            on a research design or a sharper way to explain the argument.
          </p>
          <div className="actions">
            <a className="link" href="/seminars">
              Explore the programme
            </a>
            <a className="link" href="/call-for-papers">
              Read the call for papers
            </a>
          </div>
        </div>
      </section>
      <section className="split">
        <h2>What we discuss</h2>
        <div className="block">
          <p>
            We take a broad view of social science research, with a particular focus on political
            science and sociology, the main disciplines in our department. We mostly discuss
            quantitative work, but we also appreciate qualitative research.
          </p>
          <p>
            The seminars are open to the international academic community. We particularly encourage
            early-career scholars with links to Spain to apply, and give priority to PhD students
            from UC3M and other universities.
          </p>
        </div>
      </section>
      <section className="split">
        <h2>Current board</h2>
        <div className="block">
          <p>
            We read proposals, work with speakers to schedule their talks and welcome visitors to
            the seminars. You can reach us at the address below.
          </p>
          <a href={'mailto:' + site.email}>{site.email}</a>
          <People members={members.filter((m) => m.status === 'Active')} />
        </div>
      </section>
      <section className="split">
        <h2>Founders</h2>
        <p>{site.about}</p>
      </section>
      <section className="split">
        <h2>Former members</h2>
        <div className="block">
          <p>
            We thank the organisers of earlier editions for reading proposals, inviting speakers and
            making time for discussion after every talk.
          </p>
          <People members={members.filter((m) => m.status === 'Former')} />
        </div>
      </section>
      <Visit site={site} title="Visit us" />
    </>
  )
}
