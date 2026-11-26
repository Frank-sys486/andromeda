import { Fragment, useEffect, useRef, useState } from 'react'
import { ADDONS, CABINS, MAX_PAX, PHOTOS, ROUTES, STEP_NAMES, VOUCHERS, addDays, calculate, fmt, fmtDate, getAddon, getCabin, getRoute, passengerNameError, plural, remaining } from './domain.js'
import { Breakdown, Empty, FieldError, Highlight, Icon, Photo, Search } from './ui.jsx'
import Receipt from './Receipt.jsx'

export function BookingBanner() {
  return (
    <div className="booking-band reveal zoom" id="booking">
      <Photo id="bandImg" file={PHOTOS.fleet} width={1600} />
      <div>
        <h2>Reserve your voyage</h2>
        <p>Choose your route, tell us who's coming aboard, and we'll have your cabin ready.</p>
        <span className="section-label">Reservations</span>
      </div>
    </div>
  )
}

function Progress({ step, onStep }) {
  return (
    <div className="progress" id="progress" role="progressbar" aria-label="Booking progress" aria-valuemin={1} aria-valuemax={4}
      aria-valuenow={step} aria-valuetext={`Step ${step} of 4: ${STEP_NAMES[step - 1]}`}>
      <div className="progress-track"><div className="progress-fill" id="progressFill" style={{ width: `${(step - 1) / 3 * 100}%` }} /></div>
      <ol className="steps" id="stepList">
        {STEP_NAMES.map((label, index) => {
          const number = index + 1
          return <li key={label} className={number < step ? 'done' : number === step ? 'active' : ''}>
            <button type="button" className="step-dot" data-step={number} aria-label={`Step ${number}: ${label}`}
              aria-current={number === step ? 'step' : undefined} disabled={number >= step || step === 4} onClick={() => onStep(number)}>
              <span className="num">{number}</span><span className="check"><Icon name="check" /></span>
            </button>
            <span className="step-label">{label}</span>
          </li>
        })}
      </ol>
      <p className="step-caption" id="stepCaption">Step {step} of 4 · {STEP_NAMES[step - 1]}</p>
    </div>
  )
}

function RouteCards({ query, selected, onSelect, onClear }) {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
  const routes = ROUTES.filter(route => {
    const text = [route.name, route.region, ...route.ports, `${route.nights} nights`, `${route.nights}-night`].join(' ').toLowerCase()
    return tokens.every(token => text.includes(token))
  })
  return (
    <>
      <p className="search-meta" id="searchMeta" aria-live="polite">
        {query ? `${routes.length} of ${ROUTES.length} cruises match “${query}”` : `${ROUTES.length} cruises available`}
      </p>
      <div className="route-grid" id="routeGrid">
        {routes.map(route => (
          <button key={route.id} type="button" className={`route-card${selected === route.id ? ' selected' : ''}`}
            data-route={route.id} aria-pressed={selected === route.id} onClick={() => onSelect(route.id)}>
            <div className="route-art" style={{ '--c1': route.colors[0], '--c2': route.colors[1] }}>
              <Photo file={route.photo} width={640} alt={route.name} />
              <span className="nights"><Icon name="moon" /> {route.nights} NIGHTS</span>
              {selected === route.id && <span className="selected-flag"><Icon name="check" /> Selected</span>}
            </div>
            <div className="route-info">
              <span className="region"><Highlight text={route.region} tokens={tokens} /></span>
              <h4><Highlight text={route.name} tokens={tokens} /></h4>
              <p className="ports"><Highlight text={route.ports.join(' → ')} tokens={tokens} /></p>
              <p className="desc">{route.desc}</p>
              <p className="from">From <strong>{fmt(CABINS[0].rate * route.nights)}</strong> per guest</p>
            </div>
          </button>
        ))}
      </div>
      {!routes.length && <Empty icon="search" title="No cruises found">
        <p>We couldn't find a voyage matching “{query}”.</p>
        <button type="button" className="btn btn-ghost btn-sm" id="noResultsClear" onClick={onClear}>Clear search</button>
      </Empty>}
    </>
  )
}

function CabinCards({ route, date, selected, bookings, onSelect }) {
  return (
    <div className="cabin-grid" id="cabinGrid">
      {CABINS.map(cabin => {
        const isSelected = cabin.id === selected
        const left = route && date ? remaining(bookings, route.id, date, cabin.id) : null
        let availability = 'Select a cruise first'
        let availabilityClass = 'none'
        if (route && !date) availability = 'Pick a date to see availability'
        if (left !== null) {
          availability = left === 0 ? 'Sold out' : `${left} of ${cabin.capacity} guest slots left`
          availabilityClass = left === 0 ? 'out' : left <= 3 ? 'low' : ''
        }
        return (
          <button key={cabin.id} type="button" className={`cabin-card${isSelected ? ' selected' : ''}`}
            data-cabin={cabin.id} aria-pressed={isSelected} disabled={!route || left === 0} onClick={() => onSelect(cabin.id)}>
            <div className="cabin-ph">
              <Photo file={cabin.photo} width={600} alt={`${cabin.name} cabin`} />
              <span className="tier"><Icon name={isSelected ? 'check' : 'bed'} /> {isSelected ? 'Selected' : cabin.name}</span>
            </div>
            <div className="cabin-body">
              <h4>{cabin.name}</h4>
              <p className="desc">{cabin.desc}</p>
              <p className="rate">{fmt(cabin.rate)}<span>/ night per guest</span></p>
              {route && <p className="trip">{fmt(cabin.rate * route.nights)} per guest for {plural(route.nights, 'night')}</p>}
              <p className={`avail ${availabilityClass}`}>{availability}</p>
            </div>
          </button>
        )
      })}
    </div>
  )
}

function FullSummary({ route, cabin, draft, fare }) {
  return (
    <aside aria-label="Booking summary">
      <div className="card" id="summaryCard">
        <h3><Icon name="ship" /> Your voyage</h3>
        <div id="summaryBody" aria-live="polite">
          {!route ? <p className="muted small">Pick a cruise to start planning. Your fare will update here as you go.</p> : <>
            <div className="sum-trip">
              <h4>{route.name}</h4>
              <p>{route.ports.join(' → ')}</p>
              <dl>
                <dt>Departure</dt><dd>{draft.date ? fmtDate(draft.date) : '—'}</dd>
                <dt>Duration</dt><dd>{plural(route.nights, 'night')}</dd>
                <dt>Cabin</dt><dd>{cabin?.name || '—'}</dd>
                <dt>Guests</dt><dd>{draft.pax || '—'}</dd>
              </dl>
            </div>
            {cabin ? <Breakdown fare={fare} /> : <p className="muted small">Choose a cabin class to see your fare.</p>}
          </>}
        </div>
      </div>
    </aside>
  )
}

function validate(draft, bookings) {
  const errors = {}
  if (draft.step === 1) {
    if (!draft.routeId) errors.routeGrid = 'Please choose a cruise route to continue.'
    else {
      if (!draft.date) errors.departDate = 'Please choose a sailing date.'
      if (!draft.cabinId) errors.cabinGrid = 'Please select a cabin class.'
      else if (draft.date && !remaining(bookings, draft.routeId, draft.date, draft.cabinId)) {
        errors.cabinGrid = 'That cabin class is sold out for this date.'
      }
    }
  }
  if (draft.step === 2) {
    const nameError = passengerNameError(draft.name.trim())
    if (nameError) errors.guestName = nameError
    if (!draft.email.trim()) errors.guestEmail = 'Email address is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(draft.email.trim())) errors.guestEmail = 'Enter a valid email, like name@email.com.'
    if (!draft.phone) errors.guestPhone = 'Mobile number is required.'
    else if (!/^09\d{9}$/.test(draft.phone)) errors.guestPhone = 'Use the format 09XXXXXXXXX (11 digits).'
    const left = remaining(bookings, draft.routeId, draft.date, draft.cabinId)
    if (!Number.isInteger(draft.pax) || draft.pax < 1 || draft.pax > MAX_PAX) errors.pax = `Guests must be between 1 and ${MAX_PAX}.`
    else if (draft.pax > left) errors.pax = `Only ${plural(left, 'slot')} left in ${getCabin(draft.cabinId).name} for this date.`
  }
  if (draft.step === 3 && draft.pwd) {
    const id = draft.pwdId.trim()
    if (!id) errors.pwdId = 'Enter the PWD ID number to claim the discount.'
    else if (!/^[A-Za-z0-9-]{4,20}$/.test(id)) errors.pwdId = 'Use 4–20 letters, numbers, or dashes.'
  }
  return errors
}

export default function Booking({ draft, setDraft, bookings, notify, onSelectRoute, onConfirm, receipt, onPrint, onOpenBookings, onReset, admin }) {
  const [query, setQuery] = useState('')
  const [errors, setErrors] = useState({})
  const [voucherInput, setVoucherInput] = useState('')
  const heading = useRef(null)
  const previousStep = useRef(draft.step)
  const { step, routeId, cabinId, date, pax, addons, pwd, voucher } = draft
  const route = getRoute(routeId)
  const cabin = getCabin(cabinId)
  const fare = calculate(draft)

  useEffect(() => {
    if (previousStep.current === step) return
    previousStep.current = step
    document.getElementById('progress').scrollIntoView({ behavior: 'smooth', block: 'start' })
    const timer = setTimeout(() => heading.current?.focus({ preventScroll: true }), 300)
    return () => clearTimeout(timer)
  }, [step])

  function update(patch) {
    setDraft(current => ({ ...current, ...patch }))
  }

  function setError(id, error) {
    setErrors(current => ({ ...current, [id]: error }))
  }

  function fieldProps(id, key, transform = value => value, hint) {
    return {
      id,
      className: `input${errors[id] ? ' invalid' : ''}`,
      value: draft[key],
      'aria-invalid': errors[id] ? true : undefined,
      'aria-describedby': hint ? `${hint} ${id}-error` : `${id}-error`,
      onChange: e => {
        update({ [key]: transform(e.target.value) })
        setError(id, '')
      },
    }
  }

  function next() {
    const nextErrors = validate(draft, bookings)
    const items = Object.entries(nextErrors)
    if (items.length) {
      setErrors(nextErrors)
      const [id, message] = items[0]
      const element = document.getElementById(id)
      if (id === 'routeGrid') element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      else if (id !== 'cabinGrid') element.focus()
      notify('error', items.length > 1 ? `${items.length} things need your attention` : 'Please check your details', message)
    } else if (step < 3) {
      setErrors({})
      update({ step: step + 1 })
    } else {
      onConfirm()
    }
  }

  function changeDate(nextDate) {
    setError('departDate', '')
    if (cabin && nextDate && !remaining(bookings, routeId, nextDate, cabinId)) {
      update({ date: nextDate, cabinId: null })
      notify('warning', 'Cabin sold out', `${cabin.name} is full on this date. Please pick another cabin.`)
    } else {
      update({ date: nextDate })
    }
  }

  function selectCabin(id) {
    if (!date) {
      setError('departDate', 'Please choose a sailing date first.')
      document.getElementById('departDate').focus()
      notify('warning', 'Pick a date first', 'Choose a sailing date to check cabin availability.')
      return
    }
    update({ cabinId: id })
  }

  function updatePax(value) {
    const count = value === '' ? '' : Number(value)
    update({ pax: count })
    const left = remaining(bookings, routeId, date, cabinId)
    let error = ''
    if (count > MAX_PAX) error = `Maximum of ${MAX_PAX} guests per booking.`
    else if (count > left) error = `Only ${plural(left, 'slot')} left in this cabin class.`
    setError('pax', error)
  }

  function incrementPax(delta) {
    const nextCount = Math.min(MAX_PAX, Math.max(1, (pax || 1) + delta))
    if (nextCount === pax) {
      notify('info', nextCount === MAX_PAX ? 'Guest limit reached' : 'At least 1 guest')
      return
    }
    updatePax(nextCount)
  }

  function togglePwd(checked) {
    update({ pwd: checked, pwdId: checked ? draft.pwdId : '' })
    setError('pwdId', '')
    if (checked) {
      requestAnimationFrame(() => document.getElementById('pwdId')?.focus())
      notify('success', 'PWD discount applied', '20% off your subtotal. Please enter the PWD ID number.')
    } else {
      notify('info', 'PWD discount removed', 'Your total has been updated.')
    }
  }

  function applyVoucher() {
    const code = voucherInput.trim().toUpperCase()
    if (!code || !Object.hasOwn(VOUCHERS, code)) {
      setError('voucherInput', code ? 'This code is invalid or expired.' : 'Type a voucher code first.')
      document.getElementById('voucherInput').select()
      notify(code ? 'error' : 'warning', code ? 'Invalid voucher' : 'No code entered',
        code ? `“${code}” isn’t a valid voucher code.` : 'Type a voucher code before applying.')
      return
    }
    update({ voucher: code })
    setVoucherInput('')
    setError('voucherInput', '')
    const saved = calculate({ ...draft, voucher: code }).voucherDiscount
    notify('success', 'Voucher applied', `${code}: ${VOUCHERS[code].label}. You save ${fmt(saved)}.`)
  }

  function clearRouteSearch() {
    setQuery('')
    document.getElementById('routeSearch').focus()
  }

  const review = step === 3 && route && cabin ? [
    ['Cruise', route.name], ['Departure', fmtDate(date)], ['Return', fmtDate(addDays(date, route.nights))],
    ['Cabin', cabin.name], ['Guests', pax], ['Add-ons', addons.map(id => getAddon(id).name).join(', ') || 'None'],
    ['Lead guest', draft.name], ['Email', draft.email], ['Mobile', draft.phone],
  ] : []

  return (
    <>
      <Progress step={step} onStep={number => update({ step: number })} />
      <div className={`layout${step >= 3 ? ' no-aside' : ''}`} id="layout">
        <div>
          {step === 1 && <div className="panel" id="step-1">
            <h2 tabIndex={-1} ref={heading}>Choose your voyage</h2>
            <p className="lead">Search by destination, port, or number of nights.</p>
            <Search id="routeSearch" label="Search cruises" placeholder="Try “Coron”, “Cebu”, or “3 nights”" value={query} onChange={setQuery} />
            <RouteCards query={query.trim()} selected={routeId} onClear={clearRouteSearch} onSelect={id => {
              onSelectRoute(id)
              setError('departDate', '')
            }} />
            <h3 className="section-title"><Icon name="calendar" /> Departure date</h3>
            <div className="field" style={{ maxWidth: 360 }}>
              <label htmlFor="departDate">Sailing date <span className="req">*</span></label>
              <select {...fieldProps('departDate', 'date')} disabled={!route} onChange={event => changeDate(event.target.value)}>
                <option value="">{route ? 'Choose a sailing date' : 'Select a cruise route first'}</option>
                {route?.dates.map(day => <option key={day} value={day}>{fmtDate(day)}</option>)}
              </select>
              <FieldError id="departDate" error={errors.departDate} />
            </div>
            <h3 className="section-title"><Icon name="bed" /> Cabin class</h3>
            <CabinCards route={route} date={date} selected={cabinId} bookings={bookings} onSelect={selectCabin} />
          </div>}

          {step === 2 && <div className="panel" id="step-2">
            <h2 tabIndex={-1} ref={heading}>Passenger details</h2>
            <p className="lead">Tell us about the lead guest and who's sailing with you.</p>
            <div className="card">
              <h3><Icon name="user" /> Lead guest</h3>
              <div className="form-grid">
                <div className="field full">
                  <label htmlFor="guestName">Full name <span className="req">*</span></label>
                  <input {...fieldProps('guestName', 'name')} type="text" autoComplete="name" placeholder="Juan Dela Cruz" />
                  <FieldError id="guestName" error={errors.guestName} />
                </div>
                <div className="field">
                  <label htmlFor="guestEmail">Email address <span className="req">*</span></label>
                  <input {...fieldProps('guestEmail', 'email', value => value.replace(/\s/g, ''))} type="email" autoComplete="email" placeholder="juan@email.com" />
                  <FieldError id="guestEmail" error={errors.guestEmail} />
                </div>
                <div className="field">
                  <label htmlFor="guestPhone">Mobile number <span className="req">*</span></label>
                  <input {...fieldProps('guestPhone', 'phone', value => value.replace(/\D/g, '').slice(0, 11), 'guestPhone-hint')}
                    type="tel" inputMode="numeric" maxLength={11} autoComplete="tel" placeholder="09XXXXXXXXX" />
                  <span className="hint" id="guestPhone-hint">11 digits, starting with 09</span>
                  <FieldError id="guestPhone" error={errors.guestPhone} />
                </div>
                <div className="field">
                  <label htmlFor="pax">Number of guests <span className="req">*</span></label>
                  <div className="stepper">
                    <button type="button" aria-label="Decrease guests" onClick={() => incrementPax(-1)}><Icon name="minus" /></button>
                    <input {...fieldProps('pax', 'pax', undefined, 'pax-hint')} type="number" min={1} max={MAX_PAX} inputMode="numeric" onChange={e => updatePax(e.target.value)} />
                    <button type="button" aria-label="Increase guests" onClick={() => incrementPax(1)}><Icon name="plus" /></button>
                  </div>
                  <span className="hint" id="pax-hint">1 to {MAX_PAX} guests per booking</span>
                  <FieldError id="pax" error={errors.pax} />
                </div>
              </div>
            </div>
            <div className="card">
              <h3><Icon name="sparkles" /> Onboard add-ons <span className="muted small" style={{ fontFamily: 'var(--sans)' }}>(optional, per guest)</span></h3>
              <div className="addon-grid" id="addonGrid">
                {ADDONS.map(addon => <label className="addon" key={addon.id}>
                  <input type="checkbox" id={`addon-${addon.id}`} checked={addons.includes(addon.id)}
                    onChange={e => update({ addons: e.target.checked ? [...addons, addon.id] : addons.filter(id => id !== addon.id) })} />
                  <span className="addon-ic"><Icon name={addon.icon} /></span>
                  <div><strong>{addon.name}</strong><span>{addon.desc}</span><br /><em>+{fmt(addon.price)} per guest</em></div>
                </label>)}
              </div>
            </div>
          </div>}

          {step === 3 && <div className="panel" id="step-3">
            <h2 tabIndex={-1} ref={heading}>Discounts &amp; review</h2>
            <p className="lead">Apply any discounts, then check everything before you confirm.</p>
            <div className="review-grid">
              <div>
                <div className="card">
                  <h3><Icon name="accessibility" /> PWD discount</h3>
                  <label className="check-row" htmlFor="pwdToggle">
                    <input type="checkbox" id="pwdToggle" checked={pwd} onChange={e => togglePwd(e.target.checked)} />
                    <span>Apply PWD Discount (20%)</span>
                  </label>
                  {pwd && <div className="field" id="pwdIdWrap" style={{ marginTop: '1rem' }}>
                    <label htmlFor="pwdId">PWD ID number <span className="req">*</span></label>
                    <input {...fieldProps('pwdId', 'pwdId', value => value.toUpperCase(), 'pwdId-hint')}
                      type="text" maxLength={20} placeholder="e.g. 13-7601-000-1234567" />
                    <span className="hint" id="pwdId-hint">Present the physical ID at check-in.</span>
                    <FieldError id="pwdId" error={errors.pwdId} />
                  </div>}
                </div>
                <div className="card">
                  <h3><Icon name="ticket" /> Voucher code</h3>
                  <div className="voucher-row">
                    <label htmlFor="voucherInput" className="sr-only">Voucher code</label>
                    <input id="voucherInput" className={`input${errors.voucherInput ? ' invalid' : ''}`} type="text" placeholder="Enter code"
                      autoComplete="off" value={voucherInput} disabled={!!voucher} aria-invalid={errors.voucherInput ? true : undefined}
                      aria-describedby="voucherInput-error" onChange={e => { setVoucherInput(e.target.value); setError('voucherInput', '') }}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); applyVoucher() } }} />
                    <button type="button" className="btn btn-ghost" id="applyVoucher" disabled={!!voucher} onClick={applyVoucher}>Apply</button>
                  </div>
                  <FieldError id="voucherInput" error={errors.voucherInput} />
                  <div id="voucherApplied">{voucher && <span className="chip">
                    <Icon name="check" /> <span className="code">{voucher}</span> · {VOUCHERS[voucher].label}
                    <button type="button" id="removeVoucher" aria-label={`Remove voucher ${voucher}`} onClick={() => {
                      update({ voucher: null })
                      notify('info', 'Voucher removed', `${voucher} is no longer applied.`)
                      requestAnimationFrame(() => document.getElementById('voucherInput')?.focus())
                    }}>Remove</button>
                  </span>}</div>
                  <p className="hint">One voucher per booking. Applied after the PWD discount.</p>
                </div>
                <div className="card">
                  <h3><Icon name="clipboard" /> Trip &amp; guest</h3>
                  <dl className="details" id="reviewDetails">{review.map(([label, value]) => <Fragment key={label}><dt>{label}</dt><dd>{value}</dd></Fragment>)}</dl>
                </div>
              </div>
              <div><div className="card" id="reviewCostCard">
                <h3><Icon name="receipt" /> Cost breakdown</h3>
                <div id="reviewBreakdown"><Breakdown fare={fare} /></div>
              </div></div>
            </div>
          </div>}

          {step === 4 && receipt && <div className="panel" id="step-4">
            <div className="receipt-wrap">
              <div className="success-banner">
                <div className="tick"><Icon name="check" /></div>
                <h2 tabIndex={-1} ref={heading}>You're booked!</h2>
                <p className="muted">Your reservation is confirmed and saved to {admin ? 'the dashboard' : 'My Bookings'}.</p>
              </div>
              <div id="receiptSlot"><Receipt booking={receipt} animate /></div>
              <div className="receipt-actions">
                <button type="button" className="btn" id="printReceiptBtn" onClick={() => onPrint(receipt)}><Icon name="printer" /> Print Receipt</button>
                <button type="button" className="btn btn-ghost" id="goBookingsBtn" onClick={onOpenBookings}>
                  <Icon name="clipboard" /> <span>{admin ? 'Open Dashboard' : 'View My Bookings'}</span>
                </button>
                <button type="button" className="btn btn-ghost" id="bookAnotherBtn" onClick={onReset}><Icon name="plus" /> Book Another Cruise</button>
              </div>
            </div>
          </div>}

          {step < 4 && <div className="nav-buttons" id="navButtons">
            {step > 1 && <button type="button" className="btn btn-ghost" id="backBtn" onClick={() => update({ step: step - 1 })}><Icon name="arrow-left" /> Back</button>}
            <span className="spacer" />
            <button type="button" className="btn" id="nextBtn" onClick={next}>
              {step === 3 ? <><Icon name="check" /> Confirm Booking</> : <>Continue <Icon name="arrow-right" /></>}
            </button>
          </div>}
        </div>
        {step < 3 && <FullSummary route={route} cabin={cabin} draft={draft} fare={fare} />}
      </div>
    </>
  )
}
