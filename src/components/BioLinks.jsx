import './BioLinks.css'

// The two names in the hero bio, each a link to its app with a small hover moment (mouse only; on touch they are
// plain links): Kiko pops up from behind its word and grins; Bayan's glass mark (the one its waitlist hands you) spins
// up and sways.
export function KikoLink() {
  return (
    <a className="biolink biolink--kiko" href="https://trykiko.app" target="_blank" rel="noopener noreferrer">
      Kiko
      <span className="biolink__pop" aria-hidden="true">
        <span className="biolink__kiko">
          <img src="/projects/kiko/layers/peek/kiko-happy.webp" alt="" width="82" height="90" loading="lazy" decoding="async" />
          <img src="/projects/kiko/layers/peek/kiko-exicited.webp" alt="" width="82" height="90" loading="lazy" decoding="async" />
        </span>
      </span>
    </a>
  )
}

export function BayanLink() {
  return (
    <a className="biolink biolink--bayan" href="https://getbayan.app" target="_blank" rel="noopener noreferrer">
      Bayan
      <span className="biolink__pop" aria-hidden="true">
        <span className="biolink__bayan">
          <img src="/projects/bayan/mark-glass.webp" alt="" width="96" height="96" loading="lazy" decoding="async" />
        </span>
      </span>
    </a>
  )
}
