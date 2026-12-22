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

// A link to a past seminar opens the folded term that holds it, then scrolls to it.
export function OpenTarget() {
  useEffect(() => {
    function open() {
      const target = location.hash && document.getElementById(location.hash.slice(1))
      const term = target && target.closest('details.term')
      if (!term || term.hasAttribute('open')) return
      term.setAttribute('open', '')
      target.scrollIntoView()
    }
    open()
    window.addEventListener('hashchange', open)
    return () => window.removeEventListener('hashchange', open)
  }, [])
  return null
}
