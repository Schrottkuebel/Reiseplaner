import { expect, test } from 'vitest'
import { countDays, formatDateRange, formatDays } from './dates'

test.each([
  ['2027-06-12', '2027-06-12', '12. Juni 2027'],
  ['2027-06-12', '2027-06-19', '12. – 19. Juni 2027'],
  ['2027-08-28', '2027-09-05', '28. August – 5. September 2027'],
  ['2027-12-30', '2028-01-02', '30. Dezember 2027 – 2. Januar 2028'],
])('Zeitraum %s bis %s', (start, end, expected) => {
  expect(formatDateRange(start, end)).toBe(expected)
})

test('zählt An- und Abreisetag mit, auch über die Zeitumstellung', () => {
  expect(countDays('2027-06-12', '2027-06-12')).toBe(1)
  expect(countDays('2027-03-27', '2027-03-29')).toBe(3)
})

test('schreibt Einzahl und Mehrzahl richtig', () => {
  expect(formatDays('2027-06-12', '2027-06-12')).toBe('1 Tag')
  expect(formatDays('2027-06-12', '2027-06-13')).toBe('2 Tage')
})
