import { bookedVia, fmt, fmtDate, fmtDateTime, plural } from './domain.js'
import { Breakdown, Icon } from './ui.jsx'

export default function Receipt({ booking, animate = false }) {
  const { ref, status, guest, routeName, ports, nights, date, returnDate, cabinName, pax, addons, pwdId, pwd, createdAt, cancelledAt, breakdown } = booking
  const cancelled = status === 'Cancelled'
  const maskedId = pwdId ? '•'.repeat(Math.max(0, pwdId.length - 4)) + pwdId.slice(-4) : ''
  return (
    <article className={`receipt${animate ? ' print-in' : ''}`} aria-label={`Booking receipt ${ref}`}>
      <header className="r-head">
        <div className="r-brand">
          <span className="logo" aria-hidden="true"><Icon name="brand" className="brand" /></span>
          <div><h3>Andromeda Royalty Cruise</h3><p>Official booking receipt</p></div>
        </div>
        <div className="r-ref"><span>Reference No.</span><strong>{ref}</strong></div>
      </header>
      {cancelled && <div className="r-stamp">CANCELLED</div>}
      <p className="r-meta">Booked on {fmtDateTime(createdAt)} · {bookedVia(booking)} · Status:{' '}
        <span className={`r-status${cancelled ? ' cancelled' : ''}`}>{status}</span>
        {cancelled && cancelledAt && ` · Cancelled on ${fmtDateTime(cancelledAt)}`}</p>
      <section className="r-grid">
        <div><h5><Icon name="user" /> Lead guest</h5><p>{guest.name}<br />{guest.email}<br />{guest.phone}</p></div>
        <div><h5><Icon name="ship" /> Voyage</h5><p>{routeName}<br />{ports.join(' → ')}<br />{plural(nights, 'night')}</p></div>
        <div><h5><Icon name="calendar" /> Schedule</h5><p>Departs {fmtDate(date)}<br />Returns {fmtDate(returnDate)}</p></div>
        <div><h5><Icon name="bed" /> Accommodation</h5><p>{cabinName} cabin<br />{plural(pax, 'guest')}</p></div>
      </section>
      <div className="r-block">
        <h5>Add-ons (per guest)</h5>
        <p>{addons.length ? addons.map(addon => `${addon.name} (${fmt(addon.price)})`).join(', ') : 'None'}</p>
      </div>
      {pwd && <div className="r-block"><h5>PWD discount</h5><p>PWD ID: {maskedId}. Please present the physical ID at check-in.</p></div>}
      <Breakdown fare={breakdown} />
      <p className="r-foot">Thank you for sailing with Andromeda Royalty Cruise. Please arrive at the port of embarkation at least 2 hours before departure and bring this receipt and a valid ID.</p>
    </article>
  )
}
