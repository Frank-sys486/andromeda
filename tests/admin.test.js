import assert from 'node:assert/strict'
import test from 'node:test'
import { applyEdit, editError, sailingLoads, toCsv, trend } from '../src/admin.js'
import { defaultCatalog, openSailings, voucherError, withSailing, withVoucher } from '../src/catalog.js'
import { CABINS, ROUTES, calculate, createBookingRecord, freshState, validateBooking } from '../src/domain.js'

const route = ROUTES[0]
const draft = { ...freshState(), routeId: route.id, date: route.dates[0], cabinId: 'interior', name: 'Sample Guest', email: 'sample@example.invalid', phone: '09170000000', pax: 2, addons: ['wifi'], voucher: 'ANDROMEDA10' }
const booking = createBookingRecord(draft, 'guest', [])

test('editing a booking reprices it and keeps its add-ons and voucher', () => {
  const edited = applyEdit(booking, { date: route.dates[1], cabinId: 'suite', pax: 3 }, defaultCatalog().vouchers)
  assert.equal(edited.date, route.dates[1])
  assert.equal(edited.cabinName, 'Royal Suite')
  assert.deepEqual(edited.breakdown, calculate({ ...draft, cabinId: 'suite', pax: 3 }))
  assert.ok(edited.breakdown.total > booking.breakdown.total)
})

test('an edit cannot overfill a cabin but may reuse the booking’s own places', () => {
  const suite = CABINS.find(cabin => cabin.id === 'suite')
  const full = createBookingRecord({ ...draft, cabinId: 'suite', pax: suite.capacity }, 'guest', [])
  const all = [booking, full]
  assert.match(editError(booking, { date: draft.date, cabinId: 'suite', pax: 1 }, all, route.dates), /sold out/)
  assert.equal(editError(full, { date: draft.date, cabinId: 'suite', pax: suite.capacity }, all, route.dates), '')
  assert.ok(editError(booking, { date: '2026-01-01', cabinId: 'interior', pax: 1 }, all, route.dates))
})

test('CSV export quotes commas and neutralises formulas', () => {
  const risky = { ...booking, guest: { ...booking.guest, name: '=SUM(A1), "x"' } }
  const [, row] = toCsv([risky]).split('\r\n')
  assert.ok(row.includes(`"'=SUM(A1), ""x"""`))
})

test('closed sailings leave the booking form and custom vouchers price correctly', () => {
  let catalog = withSailing(defaultCatalog(), route.id, current => ({ ...current, closed: [route.dates[0]] }))
  assert.ok(!openSailings(route, catalog).includes(route.dates[0]))
  assert.ok(validateBooking(draft, [], openSailings(route, catalog)).departDate)
  assert.ok(voucherError('ANDROMEDA10', 'percent', 10, catalog))
  assert.equal(voucherError('ISLAND25', 'percent', 25, catalog), '')
  catalog = withVoucher(catalog, 'ISLAND25', { type: 'percent', value: 0.25, active: true })
  const fare = calculate({ ...draft, voucher: 'ISLAND25' }, catalog.vouchers)
  assert.equal(fare.voucherDiscount, fare.subtotal * 0.25)
})

test('sailing loads flag nearly full and nearly empty departures', () => {
  const big = CABINS.map(cabin => createBookingRecord({ ...draft, cabinId: cabin.id, pax: cabin.capacity }, 'admin', []))
  const loads = sailingLoads(big, defaultCatalog(), '2026-11-28')
  assert.equal(loads.find(load => load.route.id === route.id && load.date === draft.date).flag, 'full')
  assert.equal(loads.find(load => load.date === '2026-12-11').flag, 'empty')
  assert.equal(loads.find(load => load.date === '2027-02-27').flag, null)
})

test('trend buckets revenue by the day a booking was made', () => {
  const made = { ...booking, createdAt: new Date(2026, 10, 20, 9).toISOString() }
  const buckets = trend([made, { ...made, status: 'Cancelled' }], { from: '2026-11-18', to: '2026-11-22' })
  assert.equal(buckets.length, 5)
  assert.deepEqual(buckets.map(bucket => bucket.count), [0, 0, 1, 0, 0])
  assert.equal(buckets[2].revenue, booking.breakdown.total)
})
