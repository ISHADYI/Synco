import test from 'node:test'
import assert from 'node:assert/strict'
import { demoPost, moscowDate, dateTitle, validate, validDate, validTime } from '../src/publication.ts'
import { connectStorage } from '../src/storage.ts'

const clock = Date.parse('2026-12-19T20:59:15Z')
const testPost = { ...demoPost(), date: '2026-12-20', time: '00:01' }

test('Дата и подписи учитывают полночь в Москве и смену года', () => {
  assert.equal(moscowDate(0, clock), '2026-12-19')
  assert.equal(moscowDate(0, clock + 60_000), '2026-12-20')
  assert.equal(moscowDate(1, Date.parse('2026-12-31T12:00Z')), '2027-01-01')
  assert.equal(dateTitle('2027-01-01', '2026-12-31'), 'Завтра')
  assert.equal(dateTitle('2026-12-20', '2026-12-20'), 'Сегодня')
  assert.match(dateTitle('2026-12-23', '2026-12-20'), /23 декабря/)
})

test('Нет округления невозможных дат и времени', () => {
  for (const date of ['2025-02-29', '2026-11-31', '', '01.09.26', '2026-13-19']) assert.equal(validDate(date), false)
  assert.equal(validDate('2028-02-29'), true)
  for (const t of ['24:00', '12:60', '', '10:0', '1234']) assert.equal(validTime(t), false)
  assert.equal(validTime('23:59'), true)
})

test('Нужно время строго в будущем по Москве', () => {
  assert.deepEqual(validate(testPost, clock), {})
  assert.equal(validate(testPost, Date.parse('2026-12-19T21:01Z')).time, 'Выберите время в будущем')
  assert.ok(validate({ ...testPost, date: '2026-12-18' }, clock).date)
})

test('Поддерживаются текст без файла и файл без текста', () => {
  assert.deepEqual(validate({ ...testPost, image: '' }, clock), {})
  assert.deepEqual(validate({ ...testPost, text: '' }, clock), {})
  const issues = validate({ ...testPost, image: '', text: '  \n', time: '', date: '', channel: '' }, clock)
  assert.deepEqual(Object.keys(issues), ['channel','content','date','time'])
})

test('При недоступности IndexedDB восстанавливается пустой и заполненный черновик', async () => {
  const values = new Map()
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    setItem: (k,v) => values.set(k, v),
    getItem: k => values.get(k) ?? null,
  } })
  const store = await connectStorage()
  assert.equal(await store.restore(), undefined)
  const withFile = { ...testPost, image: 'data:image/png;base64,abc', imageName: 'фото.png' }
  await store.save('schedule', withFile)
  assert.deepEqual(await store.restore(), withFile)
  const empty = { text:'', image: '', imageName: '', channel:'', date:'', time:'' }
  await store.save('draft', empty)
  assert.deepEqual(await store.restore(), empty)
  await store.save('draft', demoPost())
  assert.deepEqual(await store.restore(), demoPost())
  await store.save('draft', withFile)
  assert.deepEqual(await store.restore(), withFile)
  values.set('synco-publication-draft-v1', JSON.stringify({ ...testPost, image: '/chess.svg' }))
  assert.equal((await store.restore()).image, './chess.svg')
  values.delete('synco-publication-draft-v1')
  values.set('synco-draft', JSON.stringify(withFile))
  assert.deepEqual(await store.restore(), withFile)
  delete globalThis.localStorage
})
