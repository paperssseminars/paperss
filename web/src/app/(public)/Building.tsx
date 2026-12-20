'use client'
import { useEffect, useRef } from 'react'
import { mountFacade } from './facade'

export function Building() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const turn = useRef<() => void>(null)
  useEffect(() => {
    const facade = mountFacade(canvas.current!)
    turn.current = facade.next
    return () => facade.destroy()
  }, [])
  return (
    <figure className="building">
      <canvas ref={canvas} tabIndex={0} role="button" aria-label="Turn a page of Building 18" />
      <figcaption>
        <span>Fig. 01 · Building 18, Getafe</span>
        <button type="button" onClick={() => turn.current?.()}>
          Turn a page ↷
        </button>
      </figcaption>
    </figure>
  )
}
