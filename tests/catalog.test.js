import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cleanPlate, freeHours, hours, ubTime, statistics, addDays, services, partsTotal } from '../src/lib/catalog.js'

test('Монгол улсын дугаарын зай, зураасыг арилгаж том үсэг болгоно', () => {
  assert.equal(cleanPlate(' 1234-уба '), '1234УБА')
})

test('Улаанбаатарын цаг шинэ өдөр рүү шилжинэ', () => {
  const now = ubTime(new Date('2026-12-31T16:30:00Z'))
  assert.deepEqual(now, { day: '2027-01-01', hour: 0 })
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
})

test('Өнгөрсөн болон захиалгатай цаг харагдахгүй', () => {
  const now = { day: '2026-12-14', hour: 15 }
  assert.deepEqual(freeHours('2026-12-13', [], now), [])
  assert.deepEqual(freeHours(now.day, [17], now), [16, 18])
  assert.deepEqual(freeHours('2026-12-15', [], now), hours)
  assert.deepEqual(freeHours(now.day, hours, now), [])
})

test('Дууссан захиалгын ажлын хөлс ба сэлбэгийг л орлогод нэмнэ', () => {
  const parts = [{ price: 10000, qty: 2 }, { price: 15000, qty: 1 }]
  assert.equal(partsTotal(parts), 35000)
  const data = [{ status: 3, price: 45000, parts }, { status: 1, price: 60000, parts: [] }]
  assert.deepEqual(statistics(data), { total: 80000, count: 2, completed: 1 })
})

test('Үйлчилгээний дугаар давхцахгүй, үнэ эерэг байна', () => {
  assert.equal(new Set(services.map(s => s.id)).size, services.length)
  assert.ok(services.every(s => s.price > 0))
})
