// A row that moves like the Mac's Dock: each one swells as it nears the middle and its neighbours make room for it.
// Everything hangs on two numbers with springs on them: `pos` (which item is in the middle, in between while it moves)
// and `open` (1 once an item is chosen: it comes forward and the others step back).
const N = (d) => d.items.length
export const step = (d) => (d.big + d.small) / 2 + d.gap

// the rows: what is in them, which one starts in the middle, and their widths there and at the sides
export const MEALS = { items: ['breakfast', 'veg', 'salmon', 'machboos', 'cookie', 'coffee', 'dates'], first: 1, big: 285, small: 212.5, gap: 17 }
export const POSTERS = { items: ['odyssey', 'spider-man', 'dune', 'mario', 'hail-mary', 'supergirl', 'mandalorian', 'avengers', 'toy-story', 'michael'], first: 1, big: 240.5, small: 176.5, gap: 12 }

// where item `i` sits: its distance from the middle runs through a smooth hump, so size and spacing always agree;
// the row is a ring, so it never ends
export const place = (row, i, pos, open = 0) => {
  const n = N(row), { big, small, gap } = row
  const d = ((((i - pos + n / 2) % n) + n) % n) - n / 2, far = Math.abs(d), near = Math.min(far, 1)
  const hump = (1 + Math.cos(Math.PI * near)) / 2
  const x = Math.sign(d) * (small * far + (big - small) * (near / 2 + Math.sin(Math.PI * near) / (2 * Math.PI)) + gap * far + open * 9 * near)
  const size = (small + (big - small) * hump) * (1 + open * (0.035 * hump - 0.07 * (1 - hump)))
  return `translate(${x.toFixed(2)}px, 0) scale(${(size / big).toFixed(4)})`
}

const spring = (s, to, k, c, dt) => { s.v += (k * (to - s.x) - c * s.v) * dt; s.x += s.v * dt }

export const dockOn = (piece, row) => {
  const items = [...piece.querySelectorAll('.item')], FIRST = row.first, STEP = step(row)
  const pos = { x: FIRST, v: 0 }, open = { x: 0, v: 0 }
  let to = FIRST, opened = 0, held = null, raf = 0, last = 0
  const draw = () => items.forEach((el, i) => { el.style.transform = place(row, i, pos.x, open.x) })
  const tick = (now) => {
    let dt = Math.min((now - last) / 1000, 0.05)
    last = now
    if (held && dt) { const x = held(); pos.v = pos.v * 0.4 + ((x - pos.x) / dt) * 0.6; pos.x = x }
    for (; dt > 0; dt -= 1 / 240) {
      const h = Math.min(dt, 1 / 240)
      if (!held) spring(pos, to, 90, 11, h)
      spring(open, opened, 260, 13, h)
    }
    draw()
    const still = !held && [[pos, to], [open, opened]].every(([s, t]) => Math.abs(s.x - t) < 0.0005 && Math.abs(s.v) < 0.005)
    raf = still ? 0 : requestAnimationFrame(tick)
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }
  return {
    // while held, the row stays under the finger; let go, it carries that speed into the spring
    hold: (read) => { const from = pos.x, start = read(); held = () => from - (read() - start) / STEP; wake() },
    letGo: (by) => { held = null; to += by; wake() },
    choose: (on) => { opened = on ? 1 : 0; wake() },
    reset: () => { cancelAnimationFrame(raf); raf = 0; held = null; to = FIRST; opened = 0; Object.assign(pos, { x: FIRST, v: 0 }); Object.assign(open, { x: 0, v: 0 }); draw() },
  }
}
