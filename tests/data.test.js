import assert from 'node:assert/strict'
import { clinicalAlerts, emergencyParity, gestationalAge, initialPatients, obstetricError, obstetricFields, validPastDate } from '../src/shared.js'

const p = { igMode: 'ultrasound', lastPeriod: '2026-01-01', ultrasoundDate: '2026-02-01', ultrasoundWeeks: 8, ultrasoundDays: 2 }
assert.equal(gestationalAge(p, '2026-02-08').totalDays, 65)
assert.equal(gestationalAge({ igMode: 'unknown' }, '2026-02-08'), null)
assert.equal(obstetricError({ pregnancies: 2, vaginal: 1, cesareans: 0, losses: 0 }), '')
assert.ok(obstetricError({ pregnancies: 2, vaginal: 1, cesareans: 1, losses: 0 }))
assert.equal(obstetricError({ pregnancies: 9, vaginal: 1, cesareans: 1, losses: 6, hadLoss: true }), '')
assert.ok(obstetricError({ pregnancies: 9, vaginal: 1, cesareans: 1, losses: '', hadLoss: true }))
assert.ok(obstetricError({ pregnancies: 9, vaginal: 1, cesareans: -1, losses: 6 }))
assert.deepEqual(obstetricFields({}), { pregnancies: 1, vaginal: 0, cesareans: 0, losses: 0, hadLoss: false })
assert.equal(obstetricError({}), '')
assert.equal(obstetricError({ pregnancies: '', vaginal: 0 }).includes('números inteiros'), true)
assert.equal(obstetricError({ pregnancies: 1, cesareans: 1 }).includes('incluir a atual'), true)
assert.equal(obstetricError({ pregnancies: 2, losses: 4, hadLoss: false }), '')
assert.equal(clinicalAlerts(initialPatients().clara)[0].level, 'red')
assert.equal(emergencyParity({ pregnancies: 4, vaginal: 1, cesareans: 1, losses: 1 }), 'G4 P2 A1')
assert.equal(emergencyParity({}), null)
assert.equal(validPastDate('2026-02-28', '2026-02-28'), true)
assert.equal(validPastDate('2026-02-31', '2026-03-05'), false)
assert.equal(validPastDate('2026-03-01', '2026-02-28'), false)
console.log('Checks do protótipo: OK')
