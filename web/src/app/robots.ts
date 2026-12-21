import type { MetadataRoute } from 'next'

// Search engines may read the public pages; the admin panel and the API stay out.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] },
    sitemap: 'https://paperss.org/sitemap.xml',
  }
}
