// Social media posters, drawn from a seminar's details. The layout is 1080×1350 (4:5), which suits
// Instagram, LinkedIn and Bluesky, drawn at twice that size so it stays sharp on phones and in PDFs. The PDF wraps the same image and links the whole page to the seminar.
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { DateTime } from 'luxon'
import { ImageResponse } from 'next/og'
import { PDFDocument, PDFName, PDFString } from 'pdf-lib'
import QRCode from 'qrcode'
import type { Seminar } from '@/payload-types'
import { zone } from '@/schedule'

export const site = 'https://paperss.org'
export const width = 1080
export const height = 1350
const ink = '#104da3',
  soft = '#dce7f5',
  rule = '#a7bddc'
const heading = 'Bricolage Grotesque',
  sans = 'DM Sans',
  mono = 'IBM Plex Mono'

const fontFiles: [string, string, 400 | 500 | 700][] = [
  [heading, 'bricolage-grotesque/files/bricolage-grotesque', 500],
  [heading, 'bricolage-grotesque/files/bricolage-grotesque', 700],
  [sans, 'dm-sans/files/dm-sans', 400],
  [sans, 'dm-sans/files/dm-sans', 700],
  [mono, 'ibm-plex-mono/files/ibm-plex-mono', 400],
]
let fontCache: Promise<{ name: string; data: Buffer; weight: 400 | 500 | 700 }[]> | undefined
function fonts() {
  // Latin and Latin Extended cover names such as Núñez, Łukasz or Ödön.
  fontCache ??= Promise.all(
    fontFiles.flatMap(([name, file, weight]) =>
      ['latin', 'latin-ext'].map(async (subset) => ({
        name,
        weight,
        data: await readFile(
          path.join(
            process.cwd(),
            'node_modules/@fontsource',
            `${file}-${subset}-${weight}-normal.woff`,
          ),
        ),
      })),
    ),
  )
  return fontCache
}

export type Details = {
  s: Seminar
  link: string
  photo: string | null
  qr: string
  date: DateTime
}

// Photos are embedded as data, so the renderer never fetches anything itself.
// It can draw PNG, JPEG and SVG; other formats fall back to a poster without a photo.
async function photoData(s: Seminar, origin: string) {
  const src =
    s.portrait && typeof s.portrait === 'object' && s.portrait.url ? s.portrait.url : s.photo
  if (!src) return null
  try {
    const res = await fetch(new URL(src, origin))
    const type = res.headers.get('content-type')?.split(';')[0] ?? ''
    if (!res.ok || !['image/png', 'image/jpeg', 'image/svg+xml'].includes(type)) return null
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`
  } catch {
    return null
  }
}

export async function details(s: Seminar, origin: string): Promise<Details> {
  const link = site + '/seminars#seminar-' + s.id
  const svg = await QRCode.toString(link, {
    type: 'svg',
    margin: 0,
    errorCorrectionLevel: 'M',
    color: { dark: '#ffffff', light: '#00000000' },
  })
  return {
    s,
    link,
    photo: await photoData(s, origin),
    qr: 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64'),
    date: DateTime.fromISO(s.day, { zone }).setLocale('en-GB'),
  }
}

export const scale = 2
export async function png(d: Details) {
  const res = new ImageResponse(
    // The renderer scales around the centre, so the poster sits centred on the larger canvas.
    <div
      style={{
        display: 'flex',
        width: width * scale,
        height: height * scale,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ display: 'flex', width, height, transform: `scale(${scale})` }}>
        <Poster {...d} />
      </div>
    </div>,
    { width: width * scale, height: height * scale, fonts: await fonts() },
  )
  return Buffer.from(await res.arrayBuffer())
}

export async function pdf(image: Buffer, d: Details) {
  const doc = await PDFDocument.create()
  doc.setTitle(d.s.title + ' · PAPERSS seminar')
  doc.setAuthor('PAPERSS Seminar Series')
  // A 7.5 × 9.4 inch page: the image prints at 288 dpi.
  const page = doc.addPage([width / 2, height / 2])
  page.drawImage(await doc.embedPng(image), { x: 0, y: 0, width: width / 2, height: height / 2 })
  // The whole page opens the seminar's details.
  const annot = doc.context.register(
    doc.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: [0, 0, width / 2, height / 2],
      Border: [0, 0, 0],
      A: { Type: 'Action', S: 'URI', URI: PDFString.of(d.link) },
    }),
  )
  page.node.set(PDFName.of('Annots'), doc.context.obj([annot]))
  return Buffer.from(await doc.save())
}

// Shorter type for long titles, so every poster keeps its layout.
function titleSize(title: string, sizes: [number, number, number, number]) {
  const n = title.length
  return n > 120 ? sizes[3] : n > 85 ? sizes[2] : n > 55 ? sizes[1] : sizes[0]
}
function when(d: Details) {
  return [d.s.start && d.s.end ? d.s.start + '–' + d.s.end + ' Madrid' : null, d.s.venue]
    .filter(Boolean)
    .join(' · ')
}
function who(s: Seminar) {
  return [s.position, s.affiliation].filter(Boolean).join(', ')
}

function Logo({
  size,
  color = ink,
  accent = '#c2d2e9',
}: {
  size: number
  color?: string
  accent?: string
}) {
  return (
    <svg width={size} height={size * 1.04} viewBox="4 2.8 41 42.5">
      <path
        fill={color}
        d="M4.5 10.4 15.4 7.2 15.4 12.9 4.6 15.3ZM16.6 7.1 28.4 7.5 28.4 13.8 16.6 12.8ZM29.6 7.4 43.5 2.8 43.5 10.4 29.5 13.7ZM4.5 16.4 15.4 14 15.4 19.6 4.6 21.4ZM29.6 14.8 43.5 11.5 43.5 19.1 29.6 21.2ZM4.5 22.5 15.4 20.7 15.4 26.4 4.6 27.4ZM16.6 20.7 28.4 22.3 28.4 28.5 16.6 26.4ZM29.6 22.3 43.5 20.2 43.5 27.9 29.6 28.6ZM4.5 28.5 15.4 27.5 15.4 33.2 4.5 33.4ZM4.5 34.5 15.5 34.3 15.4 39.9 4.6 39.5Z"
      />
      <path
        fill={accent}
        d="M16.6 13.9 28.4 14.9 28.4 21.2 16.6 19.6ZM16.6 27.6 28.4 29.7 28.4 35.9 16.6 33.3ZM29.6 29.7 43.5 29 43.5 36.6 29.6 36.1ZM16.6 34.4 28.4 37 28.4 43.3 16.6 40.1ZM29.6 37.2 43.5 37.7 43.5 45.4 29.6 43.5Z"
      />
    </svg>
  )
}
function Brand({ color = ink, accent }: { color?: string; accent?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18, color }}>
      <Logo size={58} color={color} accent={accent} />
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
        <span style={{ fontFamily: heading, fontWeight: 700, fontSize: 40, letterSpacing: -1 }}>
          PAPERSS
        </span>
        <span style={{ fontFamily: sans, fontSize: 22, marginTop: 4 }}>Seminar Series · UC3M</span>
      </div>
    </div>
  )
}
function Label({ children, color = ink }: { children: React.ReactNode; color?: string }) {
  return (
    <span
      style={{
        fontFamily: mono,
        fontSize: 24,
        letterSpacing: 2,
        textTransform: 'uppercase',
        color,
      }}
    >
      {children}
    </span>
  )
}
function Cancelled({ s }: { s: Seminar }) {
  if (!s.cancelled) return null
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        padding: 18,
        background: '#b42318',
        color: 'white',
        fontFamily: mono,
        fontSize: 28,
        letterSpacing: 4,
      }}
    >
      CANCELLED
    </div>
  )
}
function Photo({ src, size, radius = 0 }: { src: string; size: number; radius?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      width={size}
      height={size}
      style={{ objectFit: 'cover', objectPosition: '50% 30%', borderRadius: radius }}
    />
  )
}

/* Bold blue, a calendar-style date and a QR code to the seminar's page. */
function Poster(d: Details) {
  const { s } = d
  return (
    <div
      style={{
        width,
        height,
        display: 'flex',
        flexDirection: 'column',
        background: ink,
        color: 'white',
        fontFamily: sans,
        padding: 80,
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Brand color="white" accent="#6f97d3" />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            background: 'white',
            color: ink,
            padding: '14px 30px 18px',
            borderRadius: 14,
          }}
        >
          <span style={{ fontFamily: mono, fontSize: 24, letterSpacing: 3 }}>
            {d.date.toFormat('ccc').toUpperCase()}
          </span>
          <span style={{ fontFamily: heading, fontWeight: 700, fontSize: 96, lineHeight: 1 }}>
            {d.date.toFormat('d')}
          </span>
          <span style={{ fontFamily: mono, fontSize: 24, letterSpacing: 3 }}>
            {d.date.toFormat('LLL yyyy').toUpperCase()}
          </span>
        </div>
      </div>
      <div style={{ display: 'flex', marginTop: 'auto' }}>
        <Label color={soft}>PAPERSS seminar{s.period ? ' · ' + s.period : ''}</Label>
      </div>
      <div
        style={{
          display: 'flex',
          fontFamily: heading,
          fontWeight: 700,
          fontSize: titleSize(s.title, [86, 72, 60, 48]),
          lineHeight: 1.02,
          letterSpacing: -2.5,
          marginTop: 22,
        }}
      >
        {s.title}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 56 }}>
        {d.photo && <Photo src={d.photo} size={290} radius={145} />}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
          <span style={{ fontWeight: 700, fontSize: 42 }}>{s.speaker}</span>
          <span style={{ fontSize: 28, color: soft }}>{who(s)}</span>
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          marginTop: 'auto',
          paddingTop: 36,
          borderTop: '2px solid ' + rule,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ fontFamily: mono, fontSize: 26, color: soft }}>{when(d)}</span>
          <span style={{ fontSize: 30 }}>Full details and abstract</span>
          <span style={{ fontWeight: 700, fontSize: 40 }}>paperss.org/seminars</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={d.qr} width={170} height={170} />
      </div>
      <Cancelled s={s} />
    </div>
  )
}
