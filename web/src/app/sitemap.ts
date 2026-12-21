import type { MetadataRoute } from 'next'

// The public pages, so search engines can find them without following links.
export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/seminars', '/call-for-papers', '/about'].map((path) => ({
    url: 'https://paperss.org' + path,
    changeFrequency: path === '/about' ? 'monthly' : 'weekly',
    priority: path === '/' ? 1 : 0.8,
  }))
}
