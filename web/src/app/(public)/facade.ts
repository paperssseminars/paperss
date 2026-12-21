// Adapted from the PAPERSS B — Hatch study. Each sheet keeps its own side
// and turns on its hinge in the perspective of the Getafe façade.
type Point = [number, number]
type Cell = { c: number; r: number }
// tone is the page's colour, 1 for blue and 0 for white, and never changes.
type Page = Cell & {
  side: number
  tone: number
  done: number
  turn?: { start: number; from: number }
}
type Wave = Cell & { start: number; click: boolean }

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const sin = (x: number) => Math.sin(Math.PI * x)
const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2)
const width = 620,
  columns = 36,
  rows = 4

function scatter() {
  // Reproduce the prototype's seeded layout. Leave room on either side of each hinge.
  let seed = 20241
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const candidates = []
  for (let c = 1; c < 20; c++)
    for (let r = 0; r < rows; r++) candidates.push({ c, r, order: random() })
  const pages: Page[] = []
  for (const { c, r } of candidates.sort((a, b) => a.order - b.order)) {
    if (random() < 0.6 && !pages.some((p) => Math.abs(p.c - c) <= 1 && Math.abs(p.r - r) <= 1)) {
      const side = pages.length % 5 < 3 ? 1 : 0
      pages.push({ c, r, side, tone: side, done: -Infinity })
    }
  }
  return pages
}

export function mountFacade(canvas: HTMLCanvasElement) {
  const g = canvas.getContext('2d')!
  const style = getComputedStyle(canvas)
  const blue = style.getPropertyValue('--ink').trim()
  const paper = style.getPropertyValue('--paper').trim()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const pages = scatter()
  const near = pages.filter((p) => p.c < 8).sort((a, b) => a.c - b.c || a.r - b.r)
  let sequence = 0,
    frame = 0,
    height = 0,
    scale = 1
  let hover: Cell | undefined
  let waves: Wave[] = []
  // Seen from the street, below the slabs: eye is the floor at eye level, rise how far a
  // standing hinge climbs as it comes closer, lean how far it slides back along the façade.
  const look = { eye: 4.6, rise: 0.15, lean: 0.36 }
  const half = 0.045 // Half the thickness of a slab, in floors.
  // The façade folds like an accordion: every odd hinge stands out towards the viewer,
  // so bays alternate between two planes. outer gives the front plane of those hinges,
  // where the straight edge of each slab runs.
  function point(c: number, r: number, outer = false): Point {
    const fold = outer ? 1 : Math.abs(c - 2 * Math.round(c / 2))
    const h = height * 0.194,
      step = (h * 0.81) / Math.SQRT2
    const depth = 1 / (1 + (c * step) / (width * 1.13))
    return [
      width * 0.9 - (c + fold * look.lean) * step * depth,
      height * 0.64 + (look.eye - 2.8) * h + ((r - look.eye) * h - fold * h * look.rise) * depth,
    ]
  }
  // The narrow returns turned away from the viewer take a blue shade, as in the photograph.
  function shade(c: number, r: number, a: number) {
    if (c % 2 === 0) return
    g.beginPath()
    for (const [x, y] of [point(c, r), point(c + 1, r), point(c + 1, r + 1), point(c, r + 1)])
      g.lineTo(x, y)
    g.globalAlpha = clamp(a) * 0.3
    g.fillStyle = blue
    g.fill()
  }
  function line(points: Point[], alpha: number, w = 0.8, fill = '', stroke = blue) {
    if (alpha < 0.012) return
    g.beginPath()
    for (const [x, y] of points) g.lineTo(x, y)
    if (fill) {
      g.globalAlpha = clamp(alpha * 1.6)
      g.fillStyle = fill
      g.fill()
    }
    g.globalAlpha = clamp(alpha)
    g.strokeStyle = stroke
    g.lineWidth = w * scale
    g.stroke()
  }
  function sheet(c: number, r: number, a: number, t = 0, turning = false, tone = 0) {
    if (a < 0.025) return
    const s = sin(t)
    // A page hangs under the slab above it and stands on the slab below, so as it swings
    // out its top edge slides along the underside of the slab instead of into it.
    const fit = (v: number) => (turning ? half + v * (1 - 2 * half) : v)
    // A page covers a whole face of the accordion and turns on the hinge at c: from the
    // face on its left (t = 0) out towards the viewer and over onto the face on its
    // right (t = 1). The lower corner leads and the free edge trails a little, so the
    // sheet bends like paper.
    const even = c - (c % 2)
    function p(u: number, w: number): Point {
      const v = fit(w)
      const [hx, hy] = point(c, r + v),
        [lx, ly] = point(c + 1, r + v),
        [rx, ry] = point(c - 1, r + v),
        [ox, oy] = point(even, r + v, true),
        [ix, iy] = point(even, r + v)
      const theta = Math.PI * (t + s * (0.14 * (v - 0.5) - 0.12 * u * u)),
        open = Math.sin(theta),
        left = (1 + Math.cos(theta)) / 2,
        right = 1 - left,
        // How far the page swings out: no further than the slabs reach, so it never
        // disappears behind them.
        out = 1.15
      return [
        hx + u * ((lx - hx) * left + (rx - hx) * right + (ox - ix) * out * open),
        hy + u * ((ly - hy) * left + (ry - hy) * right + (oy - iy) * out * open),
      ]
    }
    const n = turning && t !== 1 ? 14 : 1
    const edge = (u: number, v: number, x: number, y: number) =>
      Array.from({ length: n + 1 }, (_, i) => p(u + ((x - u) * i) / n, v + ((y - v) * i) / n))
    const outline = [
      ...edge(0, 0, 1, 0),
      ...edge(1, 0, 1, 1),
      ...edge(1, 1, 0, 1),
      ...edge(0, 1, 0, 0),
    ]
    if (turning) {
      const size = clamp((point(c, r)[0] - point(c + 1, r)[0]) / 45)
      // A blue page carries white lines of text, a white page blue ones.
      const print = (blueSheet: boolean, a: number) => {
        const ink = blueSheet ? paper : blue
        line(outline, a, 1.12, blueSheet ? blue : paper)
        for (let j = 0; j < 7; j++)
          line(
            edge(0.13, 0.21 + j * 0.056, j === 6 ? 0.54 : 0.83, 0.21 + j * 0.056),
            a * (blueSheet ? 1 : 0.62),
            blueSheet ? 0.6 + 1.8 * size : 0.9,
            '',
            ink,
          )
        line(edge(0.05, 0.955, 0.96, 0.955), a * 0.68, 0.55, '', ink)
      }
      // A turning page stays on its floor: whatever would rise past the slab above or
      // drop past the slab below is hidden, as the slabs stand in front of it.
      g.save()
      g.beginPath()
      for (let k = columns; k >= -2; k--) g.lineTo(...point(k, r - half, true))
      for (let k = -2; k <= columns; k++) g.lineTo(...point(k, r + 1 + half, true))
      g.clip()
      // A page keeps its own colour, at rest and through every turn.
      print(tone === 1, a)
      g.restore()
      return
    }
    line(outline, a, 0.72)
    line(edge(0.05, 0.955, 0.96, 0.955), a * 0.68, 0.55)
  }
  // The white slab at each floor is straight, held by the outer hinges. Seen from below,
  // its underside shows as a white triangle wherever the accordion folds back, and it
  // ends in a point beyond the front corner, as on Building 18. The underside is drawn
  // before the pages, which hang below it, and the front edge after them. Under the last
  // slab nothing follows, so its underside is filled but not outlined.
  function ledge(r: number) {
    const top: Point[] = [],
      edge: Point[] = [],
      folded: Point[] = []
    for (let k = columns; k >= 0; k -= 1) {
      top.push(point(k, r - half, true))
      edge.push(point(k, r + half, true))
      folded.unshift(point(k, r + half))
    }
    const reach = point(0, r)[0] - point(1, r)[0],
      tip: Point = [point(0, r)[0] + reach * 0.55, point(0, r, true)[1] - reach * 0.03]
    return {
      underside() {
        if (r < rows) line([...edge, tip, ...folded, edge[0]], 0.92, 0.9, paper)
        else {
          g.beginPath()
          for (const [x, y] of [...edge, tip, ...folded]) g.lineTo(x, y)
          g.globalAlpha = 1
          g.fillStyle = paper
          g.fill()
        }
      },
      front() {
        line([...top, tip, ...edge.slice().reverse(), top[0]], 0.92, 0.9, paper)
      },
    }
  }
  function paint() {
    cancelAnimationFrame(frame)
    const now = performance.now()
    g.clearRect(0, 0, width, height)
    waves = waves.filter((e) => now - e.start < 2400 && !motion.matches)
    // The drawing ends with the last slab: nothing behind it shows below its front edge.
    g.save()
    g.beginPath()
    g.lineTo(width + 50, -50)
    for (let k = -2; k <= columns + 2; k++) g.lineTo(...point(k, rows + half, true))
    g.lineTo(-50, point(columns + 2, rows + half, true)[1])
    g.lineTo(-50, -50)
    g.clip()
    for (let c = columns - 1; c >= 0; c--)
      for (let r = rows - 1; r >= 0; r--) {
        // Keep the whole façade legible and fade only towards its far end.
        const fade = clamp((columns - c) / 14)
        let a = Math.max(
          0.6 * fade,
          0.88 - Math.abs(c - 3) * 0.106 - Math.abs(r - 1) * 0.52,
          0.68 - Math.abs(c - 1) * 0.2 - Math.abs(r - 3) * 0.51,
        )
        for (const e of waves) {
          const distance = Math.hypot(c - e.c, (r - e.r) * 1.6)
          const elapsed = now - e.start - distance * 57
          if (elapsed < 0) continue
          const progress = elapsed / (e.click ? 1225 : 980)
          a = Math.max(
            a,
            clamp((1.27 - progress) * 3) *
              clamp(elapsed / 90) *
              clamp(1 - distance / (e.click ? 16 : 6)),
          )
        }
        if (hover && Math.abs(c - hover.c) + Math.abs(r - hover.r) < 3) a = Math.max(a, 0.52)
        shade(c, r, Math.max(a, fade * 0.8))
        sheet(c, r, a)
      }
    line([point(0, 0), point(0, rows)], 0.98, 1.35)
    const slabs = Array.from({ length: rows + 1 }, (_, r) => ledge(r))
    for (const slab of slabs) slab.underside()
    // Pages use the same drawing at rest as in a turn, so a turn ends without a jump.
    for (const page of pages) {
      if (!page.turn) sheet(page.c, page.r, 0.88, page.side, true, page.tone)
    }
    for (const page of pages) {
      if (!page.turn) continue
      const { start, from } = page.turn
      const progress = motion.matches ? 1 : clamp((now - start) / 1050)
      sheet(page.c, page.r, 0.88, from + (1 - 2 * from) * ease(progress), true, page.tone)
      if (progress === 1) {
        page.side = 1 - from
        page.done = now
        page.turn = undefined
      }
    }
    g.restore()
    for (const slab of slabs) slab.front()
    if (waves.length || pages.some((p) => p.turn)) frame = requestAnimationFrame(paint)
  }
  function hit(e: MouseEvent) {
    const box = canvas.getBoundingClientRect(),
      x = ((e.clientX - box.left) * width) / box.width,
      y = ((e.clientY - box.top) * height) / box.height
    for (let c = 0; c < columns; c++) {
      const left = point(c + 1, 0)[0],
        right = point(c, 0)[0]
      if (x < left || x > right) continue
      const k = c + (right - x) / (right - left),
        top = point(k, 0)[1],
        bottom = point(k, rows)[1]
      if (y >= top - 12 && y <= bottom + 12)
        return {
          c,
          r: Math.max(0, Math.min(rows - 1, Math.floor((rows * (y - top)) / (bottom - top)))),
        }
    }
  }
  function flip(p: Cell, click: boolean) {
    const now = performance.now()
    waves = waves.filter((e) => e.c !== p.c || e.r !== p.r).slice(-5)
    waves.push({ ...p, click, start: now })
    for (const pg of pages) {
      const x = Math.abs(pg.c - pg.side - p.c),
        y = Math.abs(pg.r - p.r),
        d = Math.hypot(x, y * 1.6)
      if (pg.turn || now < pg.done + 250 || (click ? d > 4 : x > 1 || y > 1)) continue
      pg.turn = { start: now + (click ? d * 70 : 0), from: pg.side }
    }
    paint()
  }
  function next() {
    const idle = near.filter((p) => !p.turn)
    if (!idle.length) return
    const page = idle[sequence++ % idle.length]
    page.turn = { start: performance.now(), from: page.side }
    paint()
  }
  function resize() {
    const rect = canvas.getBoundingClientRect()
    if (!rect.width) return
    height = (width * rect.height) / rect.width
    scale = width / rect.width
    canvas.width = rect.width * Math.max(2, devicePixelRatio)
    canvas.height = rect.height * Math.max(2, devicePixelRatio)
    g.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
    g.lineJoin = 'round'
    g.lineCap = 'round'
    paint()
  }
  // Pages also turn on their own. Stay still when off screen or with reduced motion.
  let visible = true
  const timer = setInterval(() => {
    if (!visible || document.hidden || motion.matches) return
    const now = performance.now()
    const idle = pages.filter((p) => !p.turn && now > p.done + 4000)
    if (!idle.length) return
    // Favour the larger, nearer pages so the movement can be seen.
    const page = idle.sort((a, b) => a.c - b.c)[Math.floor(Math.random() ** 2 * idle.length)]
    page.turn = { start: now, from: page.side }
    paint()
  }, 1400)
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
  })
  viewport.observe(canvas)
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  canvas.onpointermove = (e) => {
    if (e.pointerType === 'touch' || motion.matches) return
    const p = hit(e)
    if (p?.c === hover?.c && p?.r === hover?.r) return
    hover = p
    if (p) flip(p, false)
    else paint()
  }
  canvas.onpointerleave = () => {
    hover = undefined
    paint()
  }
  canvas.onclick = (e) => {
    const p = hit(e)
    if (p) flip(p, true)
    else next()
  }
  canvas.onkeydown = (e) => {
    if (['Enter', ' '].includes(e.key)) {
      e.preventDefault()
      next()
    }
  }
  return () => {
    clearInterval(timer)
    viewport.disconnect()
    observer.disconnect()
    cancelAnimationFrame(frame)
    canvas.onpointermove = canvas.onpointerleave = canvas.onclick = canvas.onkeydown = null
  }
}
