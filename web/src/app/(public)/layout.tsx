import { settings } from '@/content'
import { Navigation } from './navigation'
import '@fontsource-variable/newsreader/standard.css'
import '@fontsource-variable/dm-sans/standard.css'
import '@fontsource/ibm-plex-mono/400.css'
import './base.css'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: { default: 'PAPERSS — Research seminars at UC3M', template: '%s · PAPERSS' },
  robots: { index: false, follow: false },
}
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { email } = await settings()
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <Navigation />
        <main id="content">{children}</main>
        <section className="split" id="mailing">
          <h2>Get the programme</h2>
          <div className="block">
            <p>
              We email the programme at the start of each term. To receive it, send us an email and
              the organisers will add you to the mailing list.
            </p>
            <a
              className="button"
              href={
                'mailto:' +
                email +
                '?subject=PAPERSS%20programme&body=Please%20add%20me%20to%20the%20PAPERSS%20mailing%20list.'
              }
            >
              Request to join by email
            </a>
          </div>
        </section>
        <footer>
          <div>
            <strong>PAPERSS</strong>
            <p>Universidad Carlos III de Madrid</p>
          </div>
          <a href={'mailto:' + email}>{email}</a>
          <div className="actions">
            <a
              href="https://bsky.app/profile/paperssseminars.bsky.social"
              target="_blank"
              rel="noopener"
            >
              Bluesky
            </a>
            <a
              href="https://www.linkedin.com/in/paperss-seminar-series-8a59b141a/"
              target="_blank"
              rel="noopener"
            >
              LinkedIn
            </a>
          </div>
        </footer>
      </body>
    </html>
  )
}
