'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export function Clock({ next }: { next: number | null }) {
  const router = useRouter()
  useEffect(() => {
    if (!next) return
    const refresh = () => router.refresh()
    const timer = setTimeout(refresh, Math.min(2147483647, Math.max(100, next - Date.now() + 100)))
    const poll = setInterval(refresh, 60000)
    window.addEventListener('focus', refresh)
    return () => {
      clearTimeout(timer)
      clearInterval(poll)
      window.removeEventListener('focus', refresh)
    }
  }, [next, router])
  return null
}

export function Print() {
  return (
    <button className="link" onClick={() => window.print()}>
      Print call
    </button>
  )
}
export function Copy({ text, path }: { text: string; path: string }) {
  const [message, setMessage] = useState('')
  async function copy(includeText: boolean) {
    const value = (includeText ? text + ' ' : '') + new URL(path, location.origin).href
    try {
      await navigator.clipboard.writeText(value)
      setMessage(includeText ? 'Announcement copied' : 'Link copied')
    } catch {
      setMessage(value)
    }
  }
  return (
    <div className="share">
      <div className="actions">
        <button className="link" onClick={() => copy(false)}>
          Copy seminar link
        </button>
        <button className="link" onClick={() => copy(true)}>
          Copy announcement
        </button>
      </div>
      <p role="status">{message}</p>
    </div>
  )
}
