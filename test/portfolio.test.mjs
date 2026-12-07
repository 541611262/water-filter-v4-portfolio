import test from 'node:test'
import assert from 'node:assert/strict'
import { addDays, daysUntil, parseFlexibleDate } from '../src/lib/dates.ts'
import { parseDelimitedText, toCsv } from '../src/lib/import/csv.ts'
import { parseSheet } from '../src/lib/import/rows.ts'
import { buildImportPlan } from '../src/lib/import/plan.ts'
import { demoFixtures } from '../demo/data.js'

test('replacement reminder handles a month boundary', () => {
  assert.equal(addDays('2026-02-28', 1), '2026-03-01')
  assert.equal(daysUntil('2026-03-01', '2026-02-27'), 2)
  assert.equal(parseFlexibleDate('2025.2.8'), '2025-02-08')
})

test('CSV quoting preserves embedded quotes and commas', () => {
  const rows = [['客户名称', '备注'], ['示例客户', '展厅, 又名 "A"']]
  assert.deepEqual(parseDelimitedText(toCsv(rows).replace(/^\uFEFF/, '')), rows)
})

for (const language of ['en', 'zh']) {
  test(`the ${language} sample matches an installation and plans one new customer`, () => {
    const fixture = demoFixtures(language)
    const sheet = parseSheet(parseDelimitedText(fixture.csv))
    assert.ok(sheet)
    const plan = buildImportPlan(sheet, fixture.existing, fixture.operator)
    assert.deepEqual(plan.newClients.map(row => row.name), [fixture.newCustomer])
    assert.equal(plan.newDevices.length, 1)
    assert.equal(plan.deviceUpdates[0].id, 'D-101')
    assert.equal(plan.newDevices[0].fields.install_date, '2025-02-08')
  })
}
