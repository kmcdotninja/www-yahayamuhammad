// The small parts Nexaero's pieces are made of. `T` is a time or number the shared flight clock keeps (lives.js tellTime).
const A = '/projects/nexaero/'
export const Img = ({ src, ...rest }) => <img src={A + src} alt="" loading="lazy" decoding="async" draggable={false} {...rest} />
export const T = ({ t, children }) => <i className="nx__swap" data-t={t}>{children}</i>
export const Cell = ({ top, label, unit, className = '', children }) => (
  <div className={`cell ${className}`} style={{ top }}>{label}<b>{children}{unit && <small> {unit}</small>}</b></div>
)
export const Words = ({ children }) => children.split(' ').map((w, i) => <span key={i}>{w} </span>)
