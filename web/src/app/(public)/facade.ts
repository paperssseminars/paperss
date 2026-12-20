// Adapted from the PAPERSS B — Hatch study. Each sheet keeps its own side
// and turns on its hinge in the perspective of the Getafe façade.
type Point = [number, number]
type Cell = { c: number; r: number }
type Page = Cell & { side: number; done: number; turn?: { start: number; from: number } }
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
      pages.push({
        c,
        r,
        side: pages.length % 5 < 3 ? 1 : 0,
        done: -Infinity,
      })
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
  function point(c: number, r: number): Point {
    const fold = (1 - Math.cos(Math.PI * c)) / 2
    const h = height * 0.194,
      step = (h * 0.81) / Math.SQRT2
    const depth = 1 / (1 + (c * step) / (width * 1.13))
    return [
      width * 0.956 - c * step * depth,
      height * 0.64 + ((r - 2.8) * h + fold * h * 0.084) * depth,
    ]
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
  function sheet(c: number, r: number, a: number, t = 0, turning = false) {
    if (a < 0.025) return
    const s = sin(t),
      h = point(c, r + 1)[1] - point(c, r)[1]
    function p(u: number, v: number): Point {
      if (!t) return point(c + u, r + v)
      const theta = Math.PI * (t + s * 0.24 * (0.55 - v)),
        curl = Math.sin(theta)
      const [x, y] = point(c + u * Math.cos(theta), r + v),
        w = point(c + 1, r + v)[0] - point(c, r + v)[0]
      const bend = curl * (0.46 * sin(u) + u * (0.19 * sin(v) + 0.15))
      const lift = curl * (0.47 * (1 - v) * u * u + 0.13 * sin(u))
      return [x + w * bend, y - h * lift]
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
      const back = t > 0.5,
        ink = back ? paper : blue,
        size = clamp((point(c, r)[0] - point(c + 1, r)[0]) / 45)
      line(outline, a, 1.12, back ? blue : paper)
      for (let j = 1; j <= 16; j++) {
        const x = 0.04 + (0.91 * j) / 17
        line(
          edge(x, 0.04, x - 0.035, 0.94),
          a * ((back ? 0 : 0.12) + 0.6 * s * Math.pow(sin(x + t * 0.55), 6)),
          0.62,
          '',
          ink,
        )
      }
      for (let j = 0; j < 7; j++)
        line(
          edge(0.13, 0.21 + j * 0.056, j === 6 ? 0.54 : 0.83, 0.21 + j * 0.056),
          a * (back ? 1 : 0.62),
          back ? 0.6 + 1.8 * size : 0.9,
          '',
          ink,
        )
      line(edge(0.05, 0.955, 0.96, 0.955), a * 0.68, 0.55, '', ink)
      return
    }
    line(outline, a, 0.72)
    line(edge(0.05, 0.955, 0.96, 0.955), a * 0.68, 0.55)
    // Fewer strokes on the far bays, where they would merge into a solid tone.
    const count = c > 20 ? 2 : c % 2 ? (c > 11 ? 3 : 4) : c > 11 ? 5 : 9
    for (let i = 1; i < count; i++)
      line([p(i / count, 0.93), p(i / count + 0.065, 0.06)], a * (c % 2 ? 0.24 : 0.5), 0.55)
    if (pages.some((pg) => pg.c === c && pg.r === r))
      for (let j = 0; j < 6; j++)
        line([p(0.15, 0.23 + j * 0.062), p(j === 5 ? 0.58 : 0.84, 0.23 + j * 0.062)], a * 0.85, 0.6)
  }
  function paint() {
    cancelAnimationFrame(frame)
    const now = performance.now()
    g.clearRect(0, 0, width, height)
    waves = waves.filter((e) => now - e.start < 2400 && !motion.matches)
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
        sheet(c, r, a)
        const strength = fade * 0.48
        line([point(c, r), point(c + 1, r)], strength, 1.8)
        if (r === rows - 1) line([point(c, rows), point(c + 1, rows)], strength, 1.8)
      }
    line([point(0, -0.12), point(0, rows + 0.12)], 0.98, 1.35)
    for (const page of pages) {
      if (!page.turn && page.side) sheet(page.c, page.r, 0.88, 1, true)
    }
    for (const page of pages) {
      if (!page.turn) continue
      const { start, from } = page.turn
      const progress = motion.matches ? 1 : clamp((now - start) / 1050)
      sheet(page.c, page.r, 0.88, from + (1 - 2 * from) * ease(progress), true)
      if (progress === 1) {
        page.side = 1 - from
        page.done = now
        page.turn = undefined
      }
    }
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
