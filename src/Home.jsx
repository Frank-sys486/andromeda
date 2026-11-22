import { CABINS, COMMONS_PAGE, fmt, PHOTOS, ROUTES } from './domain.js'
import { HERO_BACKGROUND, Icon, Photo } from './ui.jsx'
import YachtViewer from './YachtViewer.jsx'

const EXPERIENCES = [
  { photo: PHOTOS.pool, title: 'Infinity pool & sun deck', text: 'Lounge by the pool bar with island views from morning until the stars come out.' },
  { photo: PHOTOS.dining, title: 'Fine dining salon', text: 'Filipino and international menus, plated by our chefs with fresh island produce.' },
  { photo: PHOTOS.excursion, title: 'Guided island excursions', text: 'Swim twin lagoons, snorkel coral gardens, and explore with local guides.' },
]

function Destinations({ onChooseRoute }) {
  return (
    <div className="dest-grid" id="destGrid">
      {ROUTES.map((route, i) => (
        <article key={route.id} className="dest reveal" role="button" tabIndex={0}
          style={{ '--i': i % 3, '--c1': route.colors[0], '--c2': route.colors[1] }}
          data-dest={route.id} aria-label={`Book ${route.name}, ${route.nights} nights`}
          onClick={() => onChooseRoute(route.id)} onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              onChooseRoute(route.id)
            }
          }}>
          <Photo file={route.photo} width={i < 2 ? 1200 : 800} />
          <div className="dest-top"><span className="nights"><Icon name="moon" /> {route.nights} NIGHTS</span></div>
          <div className="dest-info">
            <div>
              <span className="region">{route.region}</span>
              <h3>{route.name}</h3>
              <p>{route.desc}</p>
              <span className="go">Book this voyage <Icon name="arrow-right" /></span>
            </div>
            <div className="dest-price"><small>From</small><strong>{fmt(CABINS[0].rate * route.nights).replace('.00', '')}</strong></div>
          </div>
        </article>
      ))}
    </div>
  )
}

function Experiences() {
  return (
    <div className="exp-grid" id="expGrid">
      {EXPERIENCES.map((experience, i) => (
        <article key={experience.title} className="exp reveal" style={{ '--i': i }}>
          <div className="ph"><Photo file={experience.photo} width={800} alt={experience.title} /></div>
          <div className="txt"><h3>{experience.title}</h3><p>{experience.text}</p></div>
        </article>
      ))}
    </div>
  )
}

export function Home({ visible, goToSection, onChooseRoute }) {
  return (
    <div id="view-home" className={visible ? '' : 'hidden'}>
      <section className="hero-full" id="home" aria-label="Welcome">
        <div className="hero-bg" id="heroBg" style={{ backgroundImage: HERO_BACKGROUND }} role="img" aria-label="Luxury yacht at sea"></div>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <p className="eyebrow">Philippine island voyages</p>
          <h2>Sail the Philippine seas<br /><em>in royal comfort</em></h2>
          <p>Five curated voyages to Palawan, the Visayas, and Boracay, aboard a boutique luxury yacht made for slow, unforgettable days at sea.</p>
          <div className="hero-cta">
            <a href="#booking" onClick={goToSection} className="btn">Reserve your voyage <svg className="icon" aria-hidden="true"><use href="#i-arrow-right"/></svg></a>
            <a href="#yacht3d" onClick={goToSection} className="btn btn-light"><svg className="icon" aria-hidden="true"><use href="#i-box"/></svg> Take the 3D tour</a>
          </div>
        </div>
        <div className="hero-stats" aria-label="Highlights">
          <div><strong>5</strong><span>Curated routes</span></div>
          <div><strong>4</strong><span>Cabin classes</span></div>
          <div><strong>2–5</strong><span>Nights at sea</span></div>
          <div><strong>₱7,000</strong><span>Fares from</span></div>
        </div>
        <a href="#destinations" onClick={goToSection} className="scroll-cue" aria-label="Scroll to destinations">Scroll</a>
      </section>

      <section className="section" id="destinations">
        <div className="section-head reveal">
          <p className="eyebrow">Destinations</p>
          <h2>Where will you wake up tomorrow?</h2>
          <p>From the hidden lagoons of Palawan to the sunsets of Boracay, every route is planned around the islands worth slowing down for.</p>
          <div className="divider"></div>
        </div>
        <Destinations onChooseRoute={onChooseRoute} />
      </section>

      <section className="section" id="onboard">
        <div className="onboard">
          <div className="onboard-media reveal from-left">
            <Photo id="yachtImg" file={PHOTOS.yacht} width={1200} alt="Andromeda Royalty Cruise luxury yacht" />
            <div className="media-tag"><strong>The Andromeda</strong>Boutique luxury yacht · 96 guests</div>
          </div>
          <div className="onboard-text reveal from-right">
            <p className="eyebrow">Life onboard</p>
            <h2>A floating retreat, built for the islands</h2>
            <p>Small enough to anchor in quiet coves and grand enough to feel like a five-star resort. Every voyage includes full board, evening entertainment, and a crew that knows each island by heart.</p>
            <ul className="features">
              <li><span className="ic"><svg className="icon" aria-hidden="true"><use href="#i-concierge"/></svg></span><div><strong>Butler-style service</strong><span>Personal attention from embarkation to the final port.</span></div></li>
              <li><span className="ic"><svg className="icon" aria-hidden="true"><use href="#i-compass"/></svg></span><div><strong>Island-hopping itineraries</strong><span>Longer port stays so you can swim, dive, and explore.</span></div></li>
              <li><span className="ic"><svg className="icon" aria-hidden="true"><use href="#i-sun"/></svg></span><div><strong>Sun deck &amp; infinity pool</strong><span>Sunrise coffee, sunset cocktails, and open-sea views.</span></div></li>
            </ul>
          </div>
        </div>
        <Experiences />
      </section>

      <section className="section" id="yacht3d">
        <div className="section-head reveal">
          <p className="eyebrow">Virtual tour</p>
          <h2>Explore the Andromeda in 3D</h2>
          <p>Drag to walk around the yacht, then scroll or pinch to zoom in on the decks, the bow pool, and the bridge.</p>
          <div className="divider"></div>
        </div>
        <YachtViewer />
      </section>
    </div>
  )
}

const credits = [...new Set([
  ...Object.values(PHOTOS),
  ...ROUTES.map(route => route.photo),
  ...CABINS.map(cabin => cabin.photo),
])]

export function Footer() {
  return (
    <footer className="site-foot">
      <p>© 2026 Andromeda Royalty Cruise · A student project for HCI Final Activity 4.2</p>
      <details className="credits">
        <summary>Photo credits · Images from Wikimedia Commons (Creative Commons licensed)</summary>
        <ul id="creditList">{credits.map(file => (
          <li key={file}><a href={COMMONS_PAGE(file)} target="_blank" rel="noopener">{file.replace(/\.(jpe?g|png)$/i, '')}</a>, Wikimedia Commons</li>
        ))}</ul>
      </details>
    </footer>
  )
}
