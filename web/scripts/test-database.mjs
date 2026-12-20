import path from 'node:path'

// Tests use a throwaway SQLite file. Set TEST_DATABASE_URL to an empty, already migrated
// Postgres to run them there instead. Only local servers are accepted, never production.
export function testDatabase(dir, name) {
  const url = process.env.TEST_DATABASE_URL
  if (!url) return 'file:' + path.join(dir, name)
  if (!['localhost', '127.0.0.1'].includes(new URL(url).hostname))
    throw new Error('TEST_DATABASE_URL must point to a local Postgres.')
  return url
}
