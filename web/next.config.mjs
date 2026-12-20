import { withPayload } from '@payloadcms/next/withPayload'

export default withPayload(
  {
    devIndicators: false,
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
