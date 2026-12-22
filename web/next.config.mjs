import { withPayload } from '@payloadcms/next/withPayload'

export default withPayload(
  {
    devIndicators: false,
    // file-type loads strtok3's Node entry with a runtime import that file tracing misses.
    // Without it Vercel cannot check uploaded photos ("Could not read uploaded file for type detection").
    // The poster reads its fonts from disk, which tracing cannot see either.
    outputFileTracingIncludes: {
      '**/*': [
        './node_modules/strtok3/lib/**/*.js',
        './node_modules/@fontsource/*/files/*-latin*-{400,500,700}-normal.woff',
      ],
    },
    webpack(config) {
      config.resolve.extensionAlias = {
        '.js': ['.ts', '.tsx', '.js', '.jsx'],
        '.mjs': ['.mts', '.mjs'],
        '.cjs': ['.cts', '.cjs'],
      }
      return config
    },
  },
  { devBundleServerPackages: false },
)
