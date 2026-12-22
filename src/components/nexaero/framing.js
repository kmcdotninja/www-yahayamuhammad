// Where the board's camera stands. It centres its subject, then steps in or out a little (and aside a hair, if that isn't
// enough) until no card begins or ends right at the edge of the view: neighbours are cut clearly, or not at all.
const ZOOMS = Array.from({ length: 23 }, (_, i) => 0.8 + i * 0.02), ASIDE = [0, -0.02, 0.02, -0.04, 0.04]

// how much of a line lies along the view's edge, from 0 (well clear of it) up
const brush = (line, edge, near, from, to, size) => {
  const off = Math.abs(line - edge), along = Math.min(to, size) - Math.max(from, 0)
  return off < near && along > 0 ? (1 - off / near) * (along / size) : 0
}

// `cards`: [x, y, w, h] in the board's units; `view`: the middle and zoom asked for, in a W by H box
export const frameUp = (cards, { x, y, k }, W, H, { still = false } = {}) => {
  const near = Math.min(W, H) * 0.075
  let best, least = Infinity
  for (const zoom of ZOOMS) for (const ax of still ? [0] : ASIDE) for (const ay of still ? [0] : ASIDE) {
    if (still && zoom > 1.001) continue // sized to fit already: it may step back, never in
    const K = k * zoom, X = x + (ax * W) / K, Y = y + (ay * H) / K
    let cost = Math.abs(zoom - 1) * 0.5 + (Math.abs(ax) + Math.abs(ay)) * 3
    for (const [cx, cy, cw, ch] of cards) {
      const l = W / 2 + (cx - X) * K, t = H / 2 + (cy - Y) * K, r = l + cw * K, b = t + ch * K
      if (r < -near || l > W + near || b < -near || t > H + near) continue
      cost += brush(t, 0, near, l, r, W) + brush(b, 0, near, l, r, W) + brush(t, H, near, l, r, W) + brush(b, H, near, l, r, W)
        + brush(l, 0, near, t, b, H) + brush(r, 0, near, t, b, H) + brush(l, W, near, t, b, H) + brush(r, W, near, t, b, H)
      if (cost >= least) break
    }
    if (cost < least) { least = cost; best = { x: X, y: Y, k: K } }
  }
  return best
}
