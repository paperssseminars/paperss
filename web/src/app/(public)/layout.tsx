import { settings } from '@/content'
import { Navigation } from './navigation'
import '@fontsource-variable/bricolage-grotesque/opsz.css'
import '@fontsource-variable/dm-sans/standard.css'
import '@fontsource/ibm-plex-mono/400.css'
import './base.css'
import './motion.css'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'
const description =
  'PAPERSS (Pre- and Post-doctoral Empirical Research in Social Sciences) is a seminar series at Universidad Carlos III de Madrid where PhD students and early-career researchers present work in progress.'
export const metadata: Metadata = {
  metadataBase: new URL('https://paperss.org'),
  title: { default: 'PAPERSS — Research seminars at UC3M', template: '%s · PAPERSS' },
  description,
  alternates: { canonical: '/' },
  // Proves ownership of paperss.org to Google Search Console.
  verification: { google: '4drE7vzkA67yF_hl6OZFEqrvX5uhcw8HKvL3_T0qalo' },
  openGraph: {
    type: 'website',
    siteName: 'PAPERSS',
    locale: 'en_GB',
    title: 'PAPERSS — Research seminars at UC3M',
    description,
    url: '/',
  },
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
