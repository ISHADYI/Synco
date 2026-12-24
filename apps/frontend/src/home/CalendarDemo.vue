<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../components/Icon.vue'

const current = ref(25)
const weekStart = computed(() => current.value < 21 ? 14 : 21)
const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const statusIcons = { 'Черновик': 'draft', 'Запланирован': 'clock', 'Опубликован': 'tick' } as const
type Row = [string, string, keyof typeof statusIcons]
const posts: Record<number, Row[]> = {
  14: [['09:00', 'Новости недели', 'Опубликован']],
  15: [['14:00', 'Фотографии с турнира', 'Опубликован']],
  16: [['09:00', 'Встреча с выпускниками', 'Опубликован'], ['18:00', 'Запись на лекцию', 'Опубликован']],
  17: [['17:00', 'Разбор шахматной партии', 'Опубликован']],
  18: [['10:00', 'Открытый лекторий', 'Опубликован']],
  19: [['12:00', 'Результаты турнира', 'Опубликован']],
  20: [['18:00', 'Воскресный дайджест', 'Опубликован']],
  21: [['09:00', 'Афиша на неделю', 'Опубликован'], ['13:00', 'Зимняя фотопрогулка', 'Опубликован']],
  22: [['11:00', 'Новости факультета', 'Опубликован']],
  23: [['12:00', 'Маршруты выходного дня', 'Опубликован'], ['19:00', 'Список снаряжения', 'Опубликован']],
  24: [['15:00', 'Вечер настольных игр', 'Опубликован']],
  25: [['09:00', 'Шахматная встреча', 'Опубликован'], ['10:00', 'Рассвет в горах', 'Запланирован'], ['—', 'Новости недели', 'Черновик']],
  26: [['10:00', 'Лекция по фотографии', 'Запланирован'], ['—', 'Снимки с прогулки', 'Черновик']],
  27: [['18:00', 'Итоги недели', 'Запланирован']],
}
const benefits = [
  ['Календарь публикаций', 'Все запланированные посты — по датам.'],
  ['Понятные статусы', 'Сразу видно, опубликован пост, ещё ожидает отправки или возникла ошибка.'],
  ['Возврат к публикации', 'Откройте черновик или запланированный пост, чтобы продолжить работу с ним.'],
]
</script>
<template>
  <section class="block ruled">
    <div class="wrap calendar-layout">
      <div data-in>
        <div class="eyebrow">Публикации под контролем</div>
        <h2>Видите всё, что<br/> запланировали</h2>
        <p class="lead">Откройте календарь, чтобы посмотреть публикации на нужную дату. А в списке постов проверьте черновики, запланированные записи и результаты отправки.</p>
        <ul class="schedule-list">
          <li v-for="([name, text], i) of benefits" :key="name" data-in>
            <Icon :name="(['calendar','tick','pen'] as const)[i]"/>
            <div><h3>{{ name }}</h3><p>{{ text }}</p></div>
          </li>
        </ul>
      </div>
      <figure class="calendar-figure" data-in>
        <div class="calendar-box">
          <div class="calendar-controls">
            <strong>Декабрь 2026</strong>
            <button class="icon-btn" type="button" aria-label="Предыдущая неделя" :disabled="weekStart === 14" @click="current -= 7"><Icon name="left"/></button>
            <button class="icon-btn" type="button" aria-label="Следующая неделя" :disabled="weekStart === 21" @click="current += 7"><Icon name="right"/></button>
          </div>
          <div class="week" role="group" aria-label="Выберите день">
            <button v-for="(day, i) in days" :key="day" type="button" :aria-pressed="current === weekStart+i"
                    :aria-label="day + ', ' + (weekStart+i) + ' декабря'" @click="current = weekStart + i">
              <span>{{ day }}</span>{{ weekStart+i }}
            </button>
          </div>
          <div class="agenda" aria-live="polite" aria-atomic="true">
            <h3>Публикации на {{ current }} декабря</h3>
            <div v-for="[time, post, status] in posts[current]" :key="post" class="agenda-row">
              <span class="mono">{{ time }}</span><strong>{{ post }}</strong>
              <span class="result"><Icon :name="statusIcons[status]"/>{{ status }}</span>
            </div>
          </div>
        </div>
        <figcaption>Пример планируемого интерфейса</figcaption>
      </figure>
    </div>
  </section>
</template>
