import { spawnSync } from 'node:child_process'

// Blob storage adds its own table and admin component. Always describe the production
// shape, even without a token. These commands never contact Blob, so a placeholder will do.
process.env.BLOB_READ_WRITE_TOKEN ||= 'vercel_blob_rw_placeholder_placeholder'
for (const command of process.argv.slice(2).join(' ').split(' , ')) {
  const { status } = spawnSync(
    process.execPath,
    ['node_modules/payload/bin.js', ...command.split(' ')],
    { stdio: 'inherit' },
  )
  if (status) process.exit(status)
}
