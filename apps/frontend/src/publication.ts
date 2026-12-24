import { hasPostText } from '@synco/core'

export interface Channel {
  id: string
  name: string
  handle: string
}
export const demoChannels: Channel[] = [
  { id: 'fmkn', name: 'ФМКН СОГУ', handle: '@fmkn_demo' },
  { id: 'students', name: 'Студсовет СОГУ', handle: '@students_demo' },
  { id: 'chess', name: 'Шахматный клуб', handle: '@chess_demo' },
]

export interface Publication {
  channel: string
  text: string
  image: string
  imageName: string
  date: string
  time: string
}

export const pad = (n: number) => String(n).padStart(2, '0')
const dayMs = 86_400_000

// The calendar is independent of the computer's local date and time zone.
export function moscowDate(dayOffset = 0, now = Date.now()) {
  return new Date(now + 3 * 3_600_000 + dayMs * dayOffset).toISOString().slice(0, 10)
}

export function demoPost(): Publication {
  return {
    channel: 'fmkn',
    text: 'В субботу встречаемся на факультете, чтобы сыграть несколько партий в быстрые шахматы.\n\nНачинаем в 15:00 в аудитории 204. Приходите, даже если давно не играли, — подберём пары на месте',
    image: './chess.jpg',
    imageName: 'Шахматы.jpg',
    date: moscowDate(1),
    time: '09:00',
  }
}

export function validDate(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  const d = new Date(iso + 'T00:00:00Z')
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === iso
}
export function validTime(t: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(t)
}
export function dateTitle(date: string, today: string) {
  if (!validDate(date)) return 'Дата не выбрана'
  if (date === today) return 'Сегодня'
  if (Date.parse(date) === Date.parse(today) + dayMs) return 'Завтра'
  return new Date(date).toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'long', timeZone: 'UTC',
    year: today.slice(0,4) === date.slice(0,4) ? undefined : 'numeric',
  })
}

export type Issues = Partial<Record<'date' | 'time' | 'channel' | 'content', string>>
export function validate(data: Publication, now = Date.now()): Issues {
  const issues: Issues = {}
  if (!data.channel) issues.channel = 'Выберите канал'
  if (!hasPostText({ content: data.text }) && !data.image) issues.content = 'Добавьте текст или изображение'
  if (!validDate(data.date)) issues.date = data.date ? 'Проверьте дату' : 'Выберите дату'
  if (!validTime(data.time)) issues.time = data.time ? 'Проверьте время' : 'Укажите время'
  if (!issues.date && !issues.time && Date.parse(data.date + 'T' + data.time + ':00+03:00') <= now) {
    if (data.date < moscowDate(0, now)) issues.date = 'Выберите дату в будущем'
    else issues.time = 'Выберите время в будущем'
  }
  return issues
}
