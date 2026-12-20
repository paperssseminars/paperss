import type { Call } from '../payload-types'

export function rich(text: string): Call['description'] {
  return {
    root: {
      type: 'root',
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
      children: [
        {
          type: 'paragraph',
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
          textFormat: 0,
          textStyle: '',
          children: [
            { type: 'text', text, format: 0, mode: 'normal', style: '', detail: 0, version: 1 },
          ],
        },
      ],
    },
  }
}
