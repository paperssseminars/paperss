'use client'
import { useEffect, useRef } from 'react'
import { mountFacade } from './facade'

export function Building() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => mountFacade(canvas.current!), [])
  return (
    <figure className="building">
      <canvas ref={canvas} tabIndex={0} role="button" aria-label="Turn a page of Building 18" />
      <figcaption>
        <span>Building 18, Getafe</span>
      </figcaption>
    </figure>
  )
}
