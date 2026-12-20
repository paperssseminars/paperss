import { DateTime } from 'luxon'
import type { Seminar } from './payload-types'

export const zone = 'Europe/Madrid'
export const historicBefore = '2026-12-20'
export function instant(day: string, time: string) {
  const local = DateTime.fromISO(day + 'T' + time, { zone })
  if (
    !local.isValid ||
    local.toFormat('yyyy-MM-dd HH:mm') !== day + ' ' + time ||
    local.getPossibleOffsets().length !== 1
  )
    return NaN
  return local.toMillis()
}
export function displayDay(day: string) {
  return DateTime.fromISO(day, { zone }).setLocale('en-GB').toFormat('d LLL yyyy')
}
export function phase(s: Seminar, now: number) {
  if (s.cancelled) return 'Cancelled'
  if (s.historical || now >= instant(s.day, s.end!)) return 'Past seminar'
  return now >= instant(s.day, s.start!) ? 'Live now' : 'Upcoming'
}
export function schedule(docs: Seminar[], now: number) {
  const ordered = docs
    .slice()
    .sort((a, b) => (a.day + (a.start || '')).localeCompare(b.day + (b.start || '')))
  const programme: Seminar[] = [],
    cancelled: Seminar[] = [],
    archive = new Map<string, Seminar[]>()
  const past: Seminar[] = []
  for (const s of ordered) {
    const state = phase(s, now)
    if (state === 'Cancelled') cancelled.push(s)
    else if (state === 'Past seminar') past.push(s)
    else programme.push(s)
  }
  for (const s of past.reverse()) {
    const period = s.period || s.day.slice(0, 4)
    if (!archive.has(period)) archive.set(period, [])
    archive.get(period)!.push(s)
  }
  return { programme, cancelled, archive }
}
