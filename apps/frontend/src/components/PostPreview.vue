<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { validTime, type Publication, type Channel } from '../publication'
import AttachmentImage from './AttachmentImage.vue'
import Icon from './Icon.vue'

const props = defineProps<{ post: Publication, selected?: Channel }>()
const panel = ref<HTMLElement>()
const dialog = ref<HTMLDialogElement>()
const sticky = ref(false)
const expanded = ref(false)
const zoomed = ref(false)
const hasText = computed(() => Boolean(props.post.text.trim()))
const imageAlt = computed(() => props.post.image === './chess.jpg' ? 'Афиша «Шахматы» с фигурой коня на шахматной доске' : props.post.imageName)
let observer: ResizeObserver
function measure() {
  sticky.value = !!panel.value && panel.value.offsetHeight + 48 <= window.innerHeight
}
function enlarge() {
  zoomed.value = true
  dialog.value?.showModal()
}
onMounted(() => {
  observer = new ResizeObserver(measure)
  observer.observe(panel.value!)
  window.addEventListener('resize', measure)
})
onBeforeUnmount(() => {
  observer.disconnect()
  window.removeEventListener('resize', measure)
})
</script>

<template>
  <aside ref="panel" class="preview" :class="{ sticky, expanded }" aria-label="Предпросмотр">
    <h2 class="preview-title">Предпросмотр</h2>
    <button type="button" class="preview-toggle outline" :aria-expanded="expanded" aria-controls="preview-card"
            @click="expanded = !expanded">
      <Icon name="eye"/>{{ expanded ? 'Скрыть предпросмотр' : 'Показать предпросмотр' }}
      <Icon name="down" class="chevron" :class="{ flipped: expanded }"/>
    </button>
    <dialog ref="dialog" aria-label="Предпросмотр публикации" @close="zoomed = false"
            @click.self="dialog?.close()"></dialog>
    <Teleport v-if="dialog" :to="dialog" :disabled="!zoomed">
      <article id="preview-card" class="post-card">
        <div class="post-head">
          <div class="avatar" aria-hidden="true">
            <svg v-if="selected?.id === 'fmkn'" viewBox="0 0 42 42" stroke="currentColor" fill="none" stroke-width="1.25">
              <g transform="rotate(-32 21 21)">
                <circle cx="21" cy="21" r="15"/>
                <ellipse cx="21" cy="21" rx="8.5" ry="15"/>
                <path d="M6 21h30M21 6v30M8.2 13.2q12.8 5 25.6 0M8.2 28.8q12.8-5 25.6 0"/>
              </g>
            </svg>
            <span v-else-if="selected">{{ selected.name.slice(0, 1) }}</span>
            <Icon v-else name="telegram"/>
          </div>
          <div class="channel-copy">
            <strong>{{ selected?.name ?? 'Канал не выбран' }}</strong>
            <span class="mono">{{ selected?.handle ?? 'Telegram' }}</span>
          </div>
          <button v-if="!zoomed" type="button" class="icon-btn grow-preview" aria-label="Развернуть предпросмотр"
                  title="Развернуть предпросмотр" @click="enlarge"><Icon name="expand"/></button>
          <button v-else type="button" class="icon-btn grow-preview" aria-label="Закрыть предпросмотр"
                  autofocus @click="dialog?.close()"><Icon name="close"/></button>
        </div>
        <AttachmentImage v-if="post.image" class="poster" :src="post.image" :alt="imageAlt"/>
        <div v-if="hasText" class="post-text">{{ post.text }}</div>
        <div v-else-if="!post.image" class="empty-post">
          <Icon name="photo"/>
          <p>Здесь появится ваша публикация</p>
        </div>
        <div class="post-time mono">
          <Icon name="clock"/>{{ validTime(post.time) ? post.time : '—:—' }}
        </div>
      </article>
    </Teleport>
  </aside>
</template>
