import { Cell, Img, T, Words } from './parts.jsx'
import { MEALS, POSTERS, place } from './dock.js'

// the 3D icons, placed as in Figma: file, left, top, size
const ICONS = [['plane-3d', 66, 19, 72], ['globe', 181, 19, 76], ['pin-3d', 300, 19, 76], ['meal-3d', 64, 96, 76], ['ticket-3d', 183, 96, 76], ['clock', 302, 96, 76], ['coffee', 183, 173, 76]]

// the place card's cities, in the order they are swiped (photos: Unsplash)
const CITIES = [['london', 'London'], ['tokyo', 'Tokyo'], ['cape-town', 'Cape Town'], ['new-york', 'New York'], ['singapore', 'Singapore'], ['istanbul', 'Istanbul'], ['rio', 'Rio de Janeiro']]

const passCard = (ticket) => (
  <div className="nx__piece nx-pass nx__cut">
    <div className="hero"><Img src="glow.webp" className="glow" />{ticket}</div>
    <p className="k">NX 017 · Doha to London</p><p className="t">Your boarding pass</p><div className="x"><Img src="close.svg" /></div>
    <p className="s">Seat</p><p className="n">18A</p>
    <dl>
      <div><dt>Passenger</dt><dd>Sami<br />Haddad</dd></div><div><dt>Flight</dt><dd>NX 017</dd></div>
      <div><dt>Date</dt><dd>18 Dec</dd></div><div><dt>Lands in London</dt><dd>09:30</dd></div>
    </dl>
    <Img src="qr.png" className="qr" /><p className="scan">Scan to keep<br />it on your phone</p>
  </div>
)

// `ratio` reserves the card's height; `fill` is how much of the card's width the piece takes; `w` is the piece's width.
// `full`: the piece fills its card, edge to edge (its `.nx--full` styles), while on the board it keeps its own size.
export const PIECES = {
  logo: { ratio: '5 / 3', tone: 'ember', label: 'The Nexaero logo' },
  flight: {
    ratio: '20 / 21', w: 233.5, fill: 0.5, label: 'Flight details: time to London, distance, altitude and local times',
    body: (
      <div className="nx__piece nx-flight">
        <p style={{ top: 14.7 }}>NX 017 · DOH to LHR</p>
        <p className="tag">Cruise</p>
        <p style={{ top: 66.7, color: '#cdc8c2' }}>Time to London</p>
        <p className="hero"><T t="h">4h</T> <T t="m">10m</T></p>
        <div className="way">
          <i className="glow" /><div className="line"><i /></div>
          <div className="plane"><svg viewBox="0 0 22 22"><path transform="rotate(90 11 11) translate(2.29 2.11)" d="M17.417 12.1v-1.833L10.083 6.142V1.375a1.375 1.375 0 0 0-2.75 0v4.767L0 10.267V12.1l7.333-2.292v4.767l-2.016 1.467v1.1l3.391-.917 3.392.917v-1.1l-2.017-1.467V9.808z" /></svg></div>
        </div>
        <Cell top={139.3} label="Arrival, London" unit="GMT+0">09:30</Cell>
        <Cell top={139.3} label="Distance left" unit="km" className="r"><T t="km">2,849</T></Cell>
        <Cell top={191.9} label="Altitude" unit="ft">37,000</Cell>
        <Cell top={191.9} label="Ground speed" unit="km/h" className="r"><T t="kmh">889</T></Cell>
        <Cell top={244.5} label="Local time below · Türkiye" unit="GMT+3" className="below"><T t="doh">08:20</T></Cell>
        <Cell top={305.4} label="Time in Doha"><T t="doh">08:20</T></Cell>
        <Cell top={305.4} label="Time in London" className="r"><T t="lon">05:20</T></Cell>
      </div>
    ),
  },
  window: {
    ratio: '15 / 13', w: 233.5, fill: 0.5, tone: 'ember', label: 'A cabin window, its shade drawn by hand',
    body: (
      <div className="nx__piece nx-window">
        <div className="r1" /><div className="r2" />
        <div className="glass nx__cut"><Img src="clouds.webp" /><div className="shade"><i /></div><div className="shine" /></div>
      </div>
    ),
  },
  film: {
    ratio: '1 / 1', w: 343.4, fill: 1.01, full: true, tone: 'dark', label: 'Tonight’s pick, playing from its card',
    body: (
      <div className="nx__piece nx-film nx__cut">
        <Img src="still-dune.webp" className="scene" />
        <div className="copy">
          <p>Tonight’s pick</p><p className="name">Dune: Part Three</p><p style={{ opacity: 0.8 }}>2h 31m · Action, Adventure</p>
          <div className="nx__pill"><Img src="play.svg" />Play</div>
        </div>
        <div className="line"><i /></div>
      </div>
    ),
  },
  next: {
    ratio: '5 / 2', w: 246.1, fill: 0.78, label: 'Up next, counting down to each film',
    body: (
      <div className="nx__piece nx-next">
        <div className="art nx__cut"><Img src="still-spider-man.webp" className="now" /><Img src="still-odyssey.webp" /><Img src="still-avengers.webp" /></div>
        <p style={{ top: 6.7 }}>Up next in <i className="nx__swap count">6s</i></p>
        <div className="title now"><p className="name">Spider-Man:<br />Brand New Day</p><p className="meta">2h 25m · Action</p></div>
        <div className="title"><p className="name">The Odyssey</p><p className="meta">2h 53m · Action</p></div>
        <div className="title"><p className="name">Avengers:<br />Doomsday</p><p className="meta">2h 32m · Action</p></div>
        <div className="nx__pill"><Img src="next.svg" />Play</div>
        <svg className="ring" viewBox="0 0 68.3 35.5"><rect x="1" y="1" width="66.3" height="33.5" rx="16.75" pathLength="1" /></svg>
      </div>
    ),
  },
  posters: {
    ratio: '1 / 1', w: 442, fill: 1, label: 'The films on board: an endless row of posters, each swelling as it passes the middle',
    body: <div className="nx__piece nx-posters">{POSTERS.items.map((film, i) => <div key={film} className="item" style={{ transform: place(POSTERS, i, POSTERS.first) }}><Img src={`poster-${film}.webp`} /></div>)}</div>,
  },
  // not on the page for now: the catering film shows the meals (kept to use again)
  meals: {
    ratio: '1 / 1', w: 442, fill: 1, label: 'Choosing a meal: a row of dishes that swell as they pass the middle, and a button to add one to the cart',
    body: (
      <div className="nx__piece nx-meals">
        {MEALS.items.map((meal, i) => <div key={meal} className="item" style={{ transform: place(MEALS, i, MEALS.first) }}><Img src={`dock-${meal}.webp`} />{meal === 'salmon' && <p>Sold out</p>}</div>)}
        <div className="shut"><svg viewBox="0 0 12 12"><path d="M1.5 1.5l9 9m0-9l-9 9" /></svg></div>
        <div className="nx__pill"><b className="n">1</b><i className="nx__swap">Choose</i></div>
      </div>
    ),
  },
  place: {
    ratio: '1 / 1', w: 343.4, fill: 1.01, full: true, tone: 'dark', label: 'Seven of the cities Nexaero flies to, swiped through',
    body: (
      <div className="nx__piece nx-place nx__cut">
        {CITIES.map(([src, city], i) => <div key={src} className={i ? undefined : 'now'}><Img src={`${src}.webp`} /><p>{city}</p></div>)}
      </div>
    ),
  },
  chip: {
    ratio: '2 / 1', w: 180.6, fill: 0.72, tone: 'ember', label: 'The trip status: time left and your seat, which hands you your boarding pass', tap: 'Seat 18A, show the boarding pass',
    body: (
      <div className="nx__piece nx-chip">
        <svg viewBox="0 0 23 23"><circle cx="11.5" cy="11.5" r="8.95" /><circle cx="11.5" cy="11.5" r="8.95" pathLength="1" strokeDasharray="1" strokeDashoffset="0.52" transform="rotate(-90 11.5 11.5)" /></svg>
        <p><span><T t="h">4h</T> <T t="m">10m</T></span> to LHR</p>
        <div className="seat"><Img src="ticket.svg" /><p>18A</p></div>
      </div>
    ),
  },
  crew: {
    ratio: '5 / 3', w: 492.2, fill: 0.9, label: 'The captain speaking, captioned word by word',
    body: (
      <div className="nx__piece nx-crew">
        <div className="bars"><i /><i /><i /><i /><i /></div><p className="who">Your captain · speaking now</p>
        <Img src="headphones.webp" /><p className="say">A word from the flight deck</p>
        <p className="words"><Words>Good morning from the flight deck. We are cruising at 37,000 feet.</Words><br /><Words>The weather in London is clear.</Words></p>
      </div>
    ),
  },
  map: {
    ratio: '5 / 3', w: 463.8, fill: 1.393, full: true, tone: 'dark', label: 'Finding Hyde Park on the map',
    body: <div className="nx__piece nx-map nx__cut"><Img src="map.webp" className="streets" /><div className="pin"><i className="wave" /><i className="wave" /><div className="dot" /><p>Hyde Park</p></div></div>,
  },
  icons: {
    ratio: '442 / 249', w: 442, fill: 1, tone: 'icons', label: 'Nexaero’s 3D icons: a plane, a globe, a pin, a meal, a ticket, a clock and a coffee',
    body: <div className="nx__piece nx-icons">{ICONS.map(([src, left, top, size]) => <Img key={src} src={`${src}.webp`} style={{ left, top, width: size, height: size }} />)}</div>,
  },
  save: {
    ratio: '2 / 1', w: 272.8, fill: 0.72, label: 'Saving a place to your trip',
    body: <div className="nx__piece nx-save"><div className="nx__pill"><Img src="save.svg" /><span className="nx__swap">Save this place</span></div></div>,
  },
}

// the pieces that only appear on the board
export const BOARD_PIECES = {
  crew2: (
    <div className="nx__piece nx-crew">
      <div className="bars"><i /><i /><i /><i /><i /></div><p className="who">Cabin crew · speaking now</p>
      <Img src="meal.webp" /><p className="say">Breakfast is being served</p>
      <p className="words"><Words>We will be coming through the cabin shortly. You can also order from</Words><br /><Words>the Catering page at any time.</Words></p>
    </div>
  ),
  pass: passCard(<Img src="ticket.webp" className="ticket" />),
  // the one the camera visits: a ticket with a back, that can turn round
  passTurn: passCard(<div className="nx-turn"><div><div className="all"><i /><i /><div><i /><i /></div></div></div></div>),
  qr: <div className="nx__piece nx-qr"><Img src="qr.png" /></div>,
  food: <div className="nx__piece nx-food"><Img src="meal.webp" /><p>Food and drink</p><p className="open">Open now</p></div>,
  dish: <div className="nx__piece nx-dish"><Img src="dish.webp" className="photo" /><div className="nx__pill"><i className="nx__swap">Choose</i></div></div>,
  dish2: <div className="nx__piece nx-dish"><Img src="machboos.webp" className="photo" /><div className="nx__pill"><i className="nx__swap">Choose</i></div></div>,
  place2: <div className="nx__piece nx-place nx-place--big nx__cut"><div className="now"><Img src="cape-town-wide.webp" /><p>Cape Town</p></div></div>,
  station: <div className="nx__piece nx-info"><Img src="pin.webp" /><p>Nearest station</p><p>Hyde Park Corner or Marble Arch</p></div>,
  heathrow: <div className="nx__piece nx-info nx-info--two"><Img src="plane.webp" /><p>From Heathrow</p><p>Direct on the Piccadilly line, about 45<br />min</p></div>,
  spiderman: (
    <div className="nx__piece nx-film nx-film--short nx__cut">
      <Img src="still-spider-man.webp" className="art" />
      <div className="copy"><p className="name">Spider-Man</p><p style={{ opacity: 0.8 }}>2h 25m · Action, Adventure</p><div className="nx__pill"><Img src="play.svg" />Play</div></div>
    </div>
  ),
  odyssey: (
    <div className="nx__piece nx-film nx-film--short nx__cut">
      <Img src="still-odyssey.webp" className="art" />
      <div className="copy"><p className="name">The Odyssey</p><p style={{ opacity: 0.8 }}>2h 53m · Action, Adventure</p><div className="nx__pill"><Img src="play.svg" />Play</div></div>
    </div>
  ),
}
