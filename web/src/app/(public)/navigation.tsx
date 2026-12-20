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
        <svg
          width="54"
          height="42"
          viewBox="0 0 54 42"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.45"
          aria-hidden="true"
        >
          <path d="M2 5 14 10 26 5 39 10 52 5V32L39 37 26 32 14 37 2 32ZM14 10V37M26 5V32M39 10V37M2 10 14 15 26 10 39 15 52 10M2 15 14 20 26 15 39 20 52 15M2 20 14 25 26 20 39 25 52 20M2 25 14 30 26 25 39 30 52 25" />
        </svg>
        <span>
          <b>UC3M</b>
          <br />
          Getafe, Madrid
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
