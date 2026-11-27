import assert from 'node:assert/strict'
import test from 'node:test'
import { CABINS, ROUTES, freshState, validateBooking } from '../src/domain.js'

const draft = {
  ...freshState(),
  routeId: ROUTES[0].id,
  date: ROUTES[0].dates[0],
  cabinId: CABINS[0].id,
  name: 'Sample Guest',
  email: 'guest@example.com',
  phone: '09123456789',
}

test('voyage validation guides selection in order', () => {
  assert.deepEqual(Object.keys(validateBooking(freshState(), [])), ['routeGrid'])
  assert.deepEqual(Object.keys(validateBooking({ ...draft, date: '', cabinId: null }, [])), ['departDate'])
  assert.deepEqual(Object.keys(validateBooking({ ...draft, cabinId: null }, [])), ['cabinGrid'])
  assert.deepEqual(validateBooking(draft, []), {})
})

test('unlisted routes and sailings are rejected', () => {
  assert.ok(validateBooking({ ...draft, routeId: 'unknown' }, []).routeGrid)
  assert.ok(validateBooking({ ...draft, date: '2026-12-01' }, []).departDate)
})

test('sold-out cabins cannot advance', () => {
  const bookings = [{ status: 'Confirmed', routeId: draft.routeId, date: draft.date, cabinId: draft.cabinId, pax: CABINS[0].capacity }]
  assert.match(validateBooking(draft, bookings).cabinGrid, /sold out/)
})

test('guest details and remaining capacity are checked before review', () => {
  assert.deepEqual(validateBooking({ ...draft, step: 2 }, []), {})
  assert.ok(validateBooking({ ...draft, step: 2, phone: '123' }, []).guestPhone)
  const bookings = [{ status: 'Confirmed', routeId: draft.routeId, date: draft.date, cabinId: draft.cabinId, pax: CABINS[0].capacity - 1 }]
  assert.match(validateBooking({ ...draft, step: 2, pax: 2 }, bookings).pax, /Only 1 slot/)
})

test('PWD discount requires an ID at review', () => {
  assert.ok(validateBooking({ ...draft, step: 3, pwd: true }, []).pwdId)
  assert.deepEqual(validateBooking({ ...draft, step: 3, pwd: true, pwdId: 'DEMO-123' }, []), {})
})
