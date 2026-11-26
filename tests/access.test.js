import assert from 'node:assert/strict'
import test from 'node:test'
import { isAuthorized } from '../src/domain.js'

test('signed-out visitors and unsupported roles cannot book', () => {
  assert.equal(isAuthorized(null), false)
  assert.equal(isAuthorized(undefined), false)
  assert.equal(isAuthorized({ name: 'Visitor' }), false)
  assert.equal(isAuthorized({ role: 'visitor' }), false)
})

test('existing guest and administrator sessions can book', () => {
  assert.equal(isAuthorized({ role: 'guest', name: 'Sample Guest' }), true)
  assert.equal(isAuthorized({ role: 'admin', name: 'Admin' }), true)
})
