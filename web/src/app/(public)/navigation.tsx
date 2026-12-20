'use client'
import { usePathname } from 'next/navigation'
import { useRef, useState } from 'react'

const routes = [
  ['/seminars', 'Seminars'],
  ['/call-for-papers', 'Call for Papers'],
  ['/about', 'About'],
]
export function Navigation() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  return (
    <header
      className="top"
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
    >
      <a className="brand" href="/" aria-label="PAPERSS home">
        <svg viewBox="4 2.8 41 42.5" aria-hidden="true">
          <path
            fill="currentColor"
            d="M4.5 10.4 15.4 7.2 15.4 12.9 4.6 15.3ZM16.6 7.1 28.4 7.5 28.4 13.8 16.6 12.8ZM29.6 7.4 43.5 2.8 43.5 10.4 29.5 13.7ZM4.5 16.4 15.4 14 15.4 19.6 4.6 21.4ZM29.6 14.8 43.5 11.5 43.5 19.1 29.6 21.2ZM4.5 22.5 15.4 20.7 15.4 26.4 4.6 27.4ZM16.6 20.7 28.4 22.3 28.4 28.5 16.6 26.4ZM29.6 22.3 43.5 20.2 43.5 27.9 29.6 28.6ZM4.5 28.5 15.4 27.5 15.4 33.2 4.5 33.4ZM4.5 34.5 15.5 34.3 15.4 39.9 4.6 39.5Z"
          />
          <path
            fill="#c2d2e9"
            d="M16.6 13.9 28.4 14.9 28.4 21.2 16.6 19.6ZM16.6 27.6 28.4 29.7 28.4 35.9 16.6 33.3ZM29.6 29.7 43.5 29 43.5 36.6 29.6 36.1ZM16.6 34.4 28.4 37 28.4 43.3 16.6 40.1ZM29.6 37.2 43.5 37.7 43.5 45.4 29.6 43.5Z"
          />
        </svg>
        <span>
          <b>PAPERSS</b>
          <br />
          Seminar Series
        </span>
      </a>
      <button
        ref={toggle}
        className="menu"
        aria-expanded={open}
        aria-controls="primary"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Close ×' : 'Menu ＋'}
      </button>
      <nav
        id="primary"
        aria-label="Main"
        className={open ? 'show' : ''}
        onClick={() => setOpen(false)}
      >
        {routes.map(([path, label]) => (
          <a key={path} href={path} aria-current={pathname === path ? 'page' : undefined}>
            {label}
          </a>
        ))}
        <a className="link" href="#mailing">
          Get the programme
        </a>
      </nav>
    </header>
  )
}
