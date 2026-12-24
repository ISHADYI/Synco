<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../components/Icon.vue'
import { demoChannels } from '../publication'

const channelId = ref('fmkn')
const channel = computed(() => demoChannels.find(c => c.id === channelId.value)!)
const copy = ref('В субботу встречаемся на факультете, чтобы сыграть в быстрые шахматы. Начинаем в 15:00 в аудитории 204.')
const time = ref('09:00')
const date = ref('2026-12-25')
const announcement = ref('')
function explain(schedule: boolean) {
  announcement.value = schedule
    ? 'Это демонстрация. Пост не запланирован и не будет отправлен в Telegram.'
    : 'В этом примере черновики не сохраняются. Чтобы сохранить пост в браузере, откройте редактор.'
}
</script>

<template>
  <section id="demo" class="block ruled">
    <div class="wrap">
      <div class="headline-split">
        <div data-in>
          <div class="eyebrow">Редактор публикаций</div>
          <h2>Всё, что нужно для поста, —<br/> на одном экране</h2>
        </div>
        <div data-in>
          <p class="lead">Напишите текст, добавьте изображение и выберите канал для публикации. Сохраните пост в черновиках или сразу назначьте время выхода.</p>
          <a class="action fill" href="/editor.html">Открыть редактор <Icon name="diagonal"/></a>
        </div>
      </div>
      <div class="editor-example" data-in>
        <div class="example-top">
          <div class="micro-display">Новая публикация</div>
          <p class="demo-label">Демонстрация без сохранения и отправки</p>
        </div>
        <div class="example-body">
          <div class="example-form" @input="announcement = ''">
            <label for="demo-channel">Куда опубликовать</label>
            <div class="input-shell">
              <Icon name="telegram"/>
              <select id="demo-channel" v-model="channelId">
                <option v-for="ch in demoChannels" :key="ch.id" :value="ch.id">{{ ch.name }}</option>
              </select>
              <Icon name="down"/>
            </div>
            <label for="demo-text">Содержание</label>
            <textarea id="demo-text" v-model="copy" placeholder="Напишите текст поста…" rows="4" maxlength="800"></textarea>
            <div class="example-file"><Icon name="clip"/>Шахматы.jpg</div>
            <div class="when">
              <label>Дата<input v-model="date" type="date" lang="ru"/></label>
              <label>Время<input v-model="time" type="time" lang="ru"/></label>
            </div>
          </div>
          <div class="example-preview">
            <div class="sample-heading">Предпросмотр</div>
            <article>
              <div class="mini-head">
                <span class="peak-mark"><Icon name="telegram"/></span>
                <div><strong>{{ channel.name }}</strong><small>{{ channel.handle }}</small></div>
              </div>
              <img loading="lazy" src="/chess.jpg" alt="Афиша шахматной встречи с фигурой коня"/>
              <p v-if="copy">{{ copy }}</p>
              <div class="demo-caption"><Icon name="clock"/>{{ time || 'Время не выбрано' }}</div>
            </article>
          </div>
        </div>
        <div class="example-bottom">
          <span class="note">{{ date ? date.split('-').reverse().join('.') : 'Дата не выбрана' }} · {{ time || '—' }} МСК · {{ channel.name }}</span>
          <div class="example-actions">
            <button type="button" class="action line" @click="explain(false)">Сохранить черновик</button>
            <button type="button" class="action fill" @click="explain(true)">Запланировать</button>
          </div>
        </div>
        <div class="example-hint" role="status">{{ announcement }}</div>
      </div>
      <ul class="demo-benefits">
        <li v-for="(item, i) of ['Текст и изображение в одном редакторе', 'Выбор канала и времени публикации', 'Возможность вернуться к черновику позже']"
            :key="item" data-in :style="{ '--i': i }"><Icon name="check"/>{{ item }}</li>
      </ul>
    </div>
  </section>
</template>
