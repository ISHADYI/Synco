<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { pad, validDate, validTime, type Issues } from '../publication'
import Icon from './Icon.vue'

const date = defineModel<string>('date', { required: true })
const time = defineModel<string>('time', { required: true })
const props = defineProps<{ today: string, issues: Issues }>()
type Kind = 'date' | 'time'
const root = ref<HTMLElement>()
const popup = ref<Kind>()
const above = ref(false)
const month = ref(new Date())
const pending = ref(['09', '00'])
const monthLabel = computed(() => month.value.toLocaleDateString('ru-RU', {
  month: 'long', year: 'numeric', timeZone: 'UTC',
}).replace(' г.', ''))
const dateInput = computed({
  get: () => /^\d{4}-\d{2}-\d{2}$/.test(date.value) ? date.value.split('-').reverse().join('.') : date.value,
  set(value: string) {
    const digits = value.replace(/[.\/-]/g, '')
    if (/^\d{4}-\d\d-\d\d$/.test(value)) date.value = value
    else if (/^\d{8}$/.test(digits)) date.value = [digits.slice(4), digits.slice(2, 4), digits.slice(0, 2)].join('-')
    else date.value = value
  },
})
function editTime(event: Event) {
  const value = (event.target as HTMLInputElement).value
  time.value = /^\d{4}$/.test(value) ? value.slice(0, 2) + ':' + value.slice(2) : value
}
function formatTime() {
  if (/^\d:?\d\d$/.test(time.value)) time.value = '0' + time.value.replace(':', '').replace(/^(.)/, '$1:')
}
function formatDate() {
  const m = /^(\d\d?)[./-](\d\d?)[./-](\d{4})$/.exec(date.value)
  if (m) date.value = [m[3], pad(+m[2]), pad(+m[1])].join('-')
}
const days = computed(() => {
  const d = new Date(month.value)
  const offset = (d.getUTCDay() + 6) % 7
  d.setUTCMonth(d.getUTCMonth() + 1, 0)
  return Array.from({ length: d.getUTCDate() }, (_, i) => ({
    date: d.toISOString().slice(0, 8) + pad(i + 1),
    start: i ? undefined : offset + 1,
    day: i + 1,
  }))
})
function moveMonth(step: number) {
  const d = new Date(month.value)
  d.setUTCMonth(d.getUTCMonth() + step)
  month.value = d
}
function close(kind?: Kind) {
  popup.value = undefined
  if (kind) document.getElementById(kind)?.focus({ preventScroll: true })
}
function fieldClick(kind: Kind) {
  // On touchscreens keep the numeric keyboard separate from the picker.
  if (!matchMedia('(pointer: coarse)').matches) show(kind)
}
async function show(kind: Kind, keyboard = false) {
  if (popup.value === kind) return
  const rect = document.getElementById(kind)!.getBoundingClientRect()
  above.value = rect.bottom + 360 > window.innerHeight && rect.top > 360
  if (kind === 'date') {
    month.value = new Date((validDate(date.value) ? date.value : props.today).slice(0, 7) + '-01T00:00:00Z')
  } else pending.value = validTime(time.value) ? time.value.split(':') : ['09', '00']
  popup.value = kind
  await nextTick()
  const panel = root.value?.querySelector<HTMLElement>('.picker-panel')
  if (!panel) return
  panel.querySelectorAll<HTMLElement>('.wheel [aria-pressed=true]').forEach(item => {
    const col = item.parentElement!
    col.scrollTop = item.offsetTop - (col.clientHeight - item.offsetHeight) / 2
  })
  if (keyboard) (panel.querySelector<HTMLElement>('[aria-pressed=true]') ?? panel.querySelector('button'))?.focus()
  if (panel.getBoundingClientRect().bottom > window.innerHeight) panel.scrollIntoView({ block: 'nearest' })
}
function choose(day: string) { date.value = day; close('date') }
function outside(event: Event) {
  if (!root.value?.contains(event.target as Node)) close()
}
onMounted(() => {
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('focusin', outside)
})
</script>

<template>
  <div ref="root" class="date-grid" @keydown.esc.prevent="close(popup)">
    <div class="date-field">
      <label for="date">Дата</label>
      <div class="field" :aria-invalid="!!issues.date">
        <input id="date" v-model="dateInput" type="text" inputmode="numeric" maxlength="10" autocomplete="off"
               placeholder="ДД.ММ.ГГГГ" :aria-invalid="!!issues.date" :aria-describedby="issues.date ? 'date-error' : undefined"
               @blur="formatDate" @focus="popup === 'time' && close()" @keydown.down.prevent="show('date', true)"
               @input="close()" @click="fieldClick('date')" @keydown.enter.prevent="formatDate(); close()"/>
        <button type="button" class="icon-btn" aria-label="Открыть календарь" :aria-expanded="popup === 'date'"
                @click="popup === 'date' ? close('date') : show('date', $event.detail === 0)"><Icon name="calendar"/></button>
      </div>
      <p v-if="issues.date" id="date-error" class="error"><Icon name="alert"/>{{ issues.date }}</p>
      <Transition name="drop">
        <div v-if="popup === 'date'" class="popover picker-panel date-panel" :class="{ above }" role="group" aria-label="Календарь">
          <div class="picker-head">
            <button type="button" class="icon-btn" aria-label="Предыдущий месяц" @click="moveMonth(-1)"><Icon name="left"/></button>
            <strong aria-live="polite">{{ monthLabel }}</strong>
            <button type="button" class="icon-btn" aria-label="Следующий месяц" @click="moveMonth(1)"><Icon name="right"/></button>
          </div>
          <div class="calendar">
            <span v-for="name in ['Пн','Вт','Ср','Чт','Пт','Сб','Вс']" :key="name">{{ name }}</span>
            <button v-for="day of days" :key="day.date" :style="{ gridColumnStart: day.start }" type="button"
                    :aria-pressed="day.date === date" :aria-current="day.date === today ? 'date' : undefined"
                    @click="choose(day.date)">{{ day.day }}</button>
          </div>
          <div class="picker-foot">
            <button type="button" @click="choose('')">Очистить</button>
            <button type="button" @click="choose(today)">Сегодня</button>
          </div>
        </div>
      </Transition>
    </div>
    <div class="date-field">
      <label for="time">Время</label>
      <div class="field" :aria-invalid="!!issues.time">
        <input id="time" type="text" :value="time" inputmode="numeric" maxlength="5" autocomplete="off"
               placeholder="ЧЧ:ММ" :aria-invalid="!!issues.time" :aria-describedby="issues.time ? 'time-error' : undefined"
               @input="editTime($event); close()" @blur="formatTime" @focus="popup === 'date' && close()"
               @keydown.down.prevent="show('time', true)" @click="fieldClick('time')" @keydown.enter.prevent="formatTime(); close()"/>
        <button type="button" class="icon-btn" aria-label="Выбрать время" :aria-expanded="popup === 'time'"
                @click="popup === 'time' ? close('time') : show('time', $event.detail === 0)"><Icon name="clock"/></button>
      </div>
      <p v-if="issues.time" id="time-error" class="error"><Icon name="alert"/>{{ issues.time }}</p>
      <Transition name="drop">
        <div v-if="popup === 'time'" class="popover picker-panel time-panel" :class="{ above }" role="group" aria-label="Выбор времени">
          <div class="wheels">
            <div v-for="(limit, i) of [24,60]" :key="limit">
              <strong>{{ i === 0 ? 'Часы' : 'Минуты' }}</strong>
              <div class="wheel">
                <button v-for="n in limit" :key="n" type="button" :aria-pressed="pending[i] === pad(n - 1)"
                        @click="pending[i] = pad(n - 1)">{{ pad(n - 1) }}</button>
              </div>
            </div>
          </div>
          <div class="picker-foot">
            <button type="button" @click="time = ''; close('time')">Очистить</button>
            <button type="button" @click="time = pending.join(':'); close('time')">Готово</button>
          </div>
        </div>
      </Transition>
    </div>
  </div>
  <p class="zone">Московское время (UTC+3)</p>
</template>
