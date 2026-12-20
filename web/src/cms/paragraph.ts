import type { Call } from '../payload-types'

const base = { direction: 'ltr', format: '', indent: 0, version: 1 } as const
const words = (text: string) => [
  {
    type: 'text' as const,
    text,
    format: 0,
    mode: 'normal' as const,
    style: '',
    detail: 0,
    version: 1,
  },
]

// Each string becomes a paragraph and each array a bulleted list.
export function rich(...blocks: (string | string[])[]): Call['description'] {
  return {
    root: {
      ...base,
      type: 'root',
      children: blocks.map((block) =>
        typeof block === 'string'
          ? { ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: words(block) }
          : {
              ...base,
              type: 'list',
              listType: 'bullet',
              tag: 'ul',
              start: 1,
              children: block.map((item, i) => ({
                ...base,
                type: 'listitem',
                value: i + 1,
                children: words(item),
              })),
            },
      ),
    },
  }
}
