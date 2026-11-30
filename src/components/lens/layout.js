// The playground canvas's layout: every project clip once, in five columns of 608px cards with 32px gaps,
// each product spread over the columns and never stacked on itself, the columns levelled to one height.
// Worked out once (a seeded search, ported from the GDG talk deck's deck.js) and stored here, so the page
// doesn't spend half a second searching on every visit. Design px; the canvas scales it to the window.
// (Rebalanced when the Gukart chests clip came out: a few clips changed columns and the plain clips in each column
// were stretched or shrunk by under 4%, which their covering crop hides, so every gap is still exactly 32px.)

export const CARD_BG = { 'ks-web-letters': '#111315' } // a clip shown whole on its card's own colour

export const LAYOUT_W = 3200
export const LAYOUT_H = 4257.71

// [clip, kind (phone, tablet, image or a plain clip), x, y, width, height]
const ROWS = [
  ["ks-kikos-look", "phone", 0, 447.76, 608, 760.0],
  ["g-lusail", "", 0, 1239.76, 608, 399.11],
  ["ks-ipad-catch-levelup", "tablet", 0, 1670.87, 608, 434.0],
  ["kl-islands", "", 0, 2136.87, 608, 799.22],
  ["ks-web-letters", "", 0, 2968.09, 608, 874.16],
  ["b-learn", "", 0, 3874.25, 608, 799.22],
  ["g-airport", "", 640, 442.77, 608, 355.89],
  ["b-feeling", "", 640, 830.66, 608, 740.82],
  ["g-podium", "", 640, 1603.48, 608, 355.89],
  ["ks-tracing", "phone", 640, 1991.37, 608, 760.0],
  ["g-photo", "", 640, 2783.37, 608, 320.3],
  ["kl-child", "", 640, 3135.67, 608, 740.81],
  ["ks-kiko-alive", "phone", 640, 3908.48, 608, 760.0],
  ["g-dala", "", 1280, 697.01, 608, 369.85],
  ["ks-web-trace-abc", "", 1280, 1098.86, 608, 631.66],
  ["kk-testimonials", "", 1280, 1762.52, 608, 371.8],
  ["b-player", "", 1280, 2166.32, 608, 769.88],
  ["ks-game-time", "phone", 1280, 2968.2, 608, 760.0],
  ["g-worldtour", "", 1280, 3760.2, 608, 360.65],
  ["kl-qr", "", 1280, 4152.85, 608, 769.87],
  ["b-find", "", 1920, 74.66, 608, 322.46],
  ["ks-runner", "phone", 1920, 429.12, 608, 760.0],
  ["g-cockpit", "", 1920, 1221.12, 608, 358.3],
  ["ks-story-time", "phone", 1920, 1611.42, 608, 760.0],
  ["kl-walk", "", 1920, 2403.42, 608, 745.82],
  ["g-changi", "", 1920, 3181.24, 608, 322.46],
  ["ks-web-levelup", "", 1920, 3535.7, 608, 764.67],
  ["ks-ipad-journey", "tablet", 2560, 60.38, 608, 434.0],
  ["g-night", "", 2560, 526.38, 608, 404.87],
  ["kl-baa", "", 2560, 963.25, 608, 842.77],
  ["g-fire", "", 2560, 1838.02, 608, 404.87],
  ["ks-post-meet", "image", 2560, 2274.89, 608, 741.14],
  ["b-playground", "", 2560, 3048.03, 608, 420.86],
  ["kk-start-prompting", "", 2560, 3500.89, 608, 407.0],
  ["g-stunt", "", 2560, 3939.89, 608, 346.2],
]

export const TILES = ROWS.map(([name, kind, x, y, w, h]) => ({ name, kind, x, y, w, h }))
