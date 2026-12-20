import path from 'node:path'

type Env = Record<string, string | undefined>

// Resolves where data, photos and emails go. Production never falls back to the local disk.
export function environment(env: Env) {
  const production = env.NODE_ENV === 'production'
  if (!env.PAYLOAD_SECRET) throw new Error('Set PAYLOAD_SECRET.')
  if (!env.DATABASE_URL && (production || env.VERCEL)) throw new Error('Set DATABASE_URL.')
  const url = env.DATABASE_URL || 'file:./paperss.db'
  const sqlite = url.startsWith('file:')
  if (!sqlite && !/^postgres(ql)?:\/\//.test(url))
    throw new Error('DATABASE_URL must start with file: or postgresql://.')
  if (sqlite && env.VERCEL) throw new Error('Vercel needs a Postgres DATABASE_URL.')
  if (!sqlite && production && !env.BLOB_READ_WRITE_TOKEN)
    throw new Error('Set BLOB_READ_WRITE_TOKEN to store photos in production.')
  return {
    secret: env.PAYLOAD_SECRET,
    url,
    sqlite,
    blobToken: env.BLOB_READ_WRITE_TOKEN || undefined,
    resendKey: env.RESEND_API_KEY || undefined,
    // Local photos sit next to the SQLite file, so each test database keeps its own.
    mediaDir: path.resolve(sqlite ? path.dirname(url.slice(5)) : '.', 'media'),
    // Payload only writes absolute password reset links for hosts listed here.
    origins: [
      ...new Set(
        [env.VERCEL_PROJECT_PRODUCTION_URL, env.VERCEL_BRANCH_URL, env.VERCEL_URL]
          .filter(Boolean)
          .map((host) => 'https://' + host),
      ),
    ],
  }
}
