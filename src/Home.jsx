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
        <button key={route.id} type="button" className="dest reveal"
          style={{ '--i': i % 3, '--c1': route.colors[0], '--c2': route.colors[1] }}
          data-dest={route.id} aria-label={`Book ${route.name}, ${route.nights} nights`}
          onClick={() => onChooseRoute(route.id)}>
          <span className="dest-media"><Photo file={route.photo} width={i === 0 ? 1200 : 800} /></span>
          <span className="dest-info">
            <span className="dest-meta"><span className="region">{route.region}</span><span>{route.nights} nights at sea</span></span>
            <span className="dest-name">{route.name}</span>
            <span className="dest-description">{route.desc}</span>
            <span className="dest-bottom">
              <span className="dest-price"><small>From </small><strong>{fmt(CABINS[0].rate * route.nights).replace('.00', '')}</strong></span>
              <span className="go">Book this voyage <Icon name="arrow-right" /></span>
            </span>
          </span>
        </button>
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
        <div className="hero-content">
          <h2>Sail the<br />Philippine seas<br /><em>in royal comfort.</em></h2>
          <p>Five curated voyages to Palawan, the Visayas, and Boracay, aboard a boutique luxury yacht made for slow, unforgettable days at sea.</p>
          <div className="hero-cta">
            <a href="#booking" onClick={goToSection} className="btn">Reserve your voyage <svg className="icon" aria-hidden="true"><use href="#i-arrow-right"/></svg></a>
            <a href="#yacht3d" onClick={goToSection} className="text-link"><svg className="icon" aria-hidden="true"><use href="#i-box"/></svg> Take the 3D tour</a>
          </div>
          <a href="#destinations" onClick={goToSection} className="scroll-cue">Discover the islands <Icon name="arrow-right" /></a>
        </div>
        <div className="hero-visual">
          <div className="hero-bg" id="heroBg" style={{ backgroundImage: HERO_BACKGROUND }} role="img" aria-label="Luxury yacht at sea"></div>
          <div className="hero-overlay"></div>
          <div className="hero-caption"><span>Philippine island voyages</span><span>Andromeda Royalty Cruise</span></div>
        </div>
      </section>
      <div className="voyage-facts" aria-label="Highlights">
        <p><strong>5</strong> curated routes</p>
        <p><strong>4</strong> cabin classes</p>
        <p><strong>2–5</strong> nights at sea</p>
        <p>Fares from <strong>₱7,000</strong></p>
      </div>

      <section className="section" id="destinations">
        <div className="section-head reveal">
          <h2>Where will you<br /><em>wake up tomorrow?</em></h2>
          <div><p>From the hidden lagoons of Palawan to the sunsets of Boracay, every route is planned around the islands worth slowing down for.</p><span className="section-label">Destinations · Five curated voyages</span></div>
        </div>
        <Destinations onChooseRoute={onChooseRoute} />
      </section>

      <section className="tour-section" id="yacht3d">
        <div className="section tour-inner">
          <div className="section-head reveal">
            <h2>Meet the Andromeda.<br /><em>Every angle, in 3D.</em></h2>
            <div><p>Drag to walk around the yacht, then scroll or pinch to zoom in on the decks, the bow pool, and the bridge.</p><span className="section-label">Virtual tour · Explore the Andromeda in 3D</span></div>
          </div>
          <YachtViewer />
          <div className="vessel-rail"><p><Icon name="ship" /> The Andromeda</p><p>Boutique luxury yacht · 96 guests</p><a href="#booking" onClick={goToSection} className="text-link">Find your cabin <Icon name="arrow-right" /></a></div>
        </div>
      </section>

      <section className="section" id="onboard">
        <div className="onboard">
          <div className="onboard-media reveal from-left">
            <Photo id="yachtImg" file={PHOTOS.yacht} width={1200} alt="Andromeda Royalty Cruise luxury yacht" />
            <div className="media-tag"><strong>The Andromeda</strong>Boutique luxury yacht · 96 guests</div>
          </div>
          <div className="onboard-text reveal from-right">
            <h2>A floating retreat,<br /><em>built for the islands.</em></h2>
            <p>Small enough to anchor in quiet coves and grand enough to feel like a five-star resort. Every voyage includes full board, evening entertainment, and a crew that knows each island by heart.</p>
            <ul className="features">
              <li><div><strong>Butler-style service</strong><span>Personal attention from embarkation to the final port.</span></div></li>
              <li><div><strong>Island-hopping itineraries</strong><span>Longer port stays so you can swim, dive, and explore.</span></div></li>
              <li><div><strong>Sun deck &amp; infinity pool</strong><span>Sunrise coffee, sunset cocktails, and open-sea views.</span></div></li>
            </ul>
            <p className="section-label">Life onboard</p>
          </div>
        </div>
        <Experiences />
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
      <div className="footer-brand"><Icon name="brand" /><span>Andromeda</span><small>Royalty Cruise</small></div>
      <p>© 2026 Andromeda Royalty Cruise</p>
      <details className="credits">
        <summary>Photo credits · Images from Wikimedia Commons (Creative Commons licensed)</summary>
        <ul id="creditList">{credits.map(file => (
          <li key={file}><a href={COMMONS_PAGE(file)} target="_blank" rel="noopener">{file.replace(/\.(jpe?g|png)$/i, '')}</a>, Wikimedia Commons</li>
        ))}</ul>
      </details>
    </footer>
  )
}
