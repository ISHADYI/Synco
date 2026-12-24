<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import SiteHeader from './components/SiteHeader.vue'
import ChannelPicker from './components/ChannelPicker.vue'
import AttachmentImage from './components/AttachmentImage.vue'
import PostPreview from './components/PostPreview.vue'
import ScheduleFields from './components/ScheduleFields.vue'
import TitleArt from './components/TitleArt.vue'
import Icon from './components/Icon.vue'
import { dateTitle, demoChannels, moscowDate, validTime, validate, type Issues, type Publication } from './publication'
import type { Action, StorageAdapter } from './storage'

const props = defineProps<{ storage: StorageAdapter, initial: Publication, warning: string }>()
const channels = ref(new URLSearchParams(location.search).get('channels') === 'empty' ? [] : demoChannels)
const post = reactive({ ...props.initial })
const selected = computed(() => channels.value.find(c => c.id === post.channel))
if (!selected.value) post.channel = ''
const today = ref(moscowDate())
const summary = computed(() => {
  const when = validTime(post.time) ? ' в ' + post.time + ' (МСК)' : ' · Время не выбрано'
  return dateTitle(post.date, today.value) + when + ' · ' + (selected.value?.name ?? 'Канал не выбран')
})
const fileInput = ref<HTMLInputElement>()
const uploadButton = ref<HTMLButtonElement>()
const busy = ref<Action>()
const success = ref<Action>()
const feedback = ref(props.warning)
const errors = ref<Issues>({})
const fileError = ref('')
const reading = ref(false)
const saving = computed(() => !!busy.value || reading.value)
const actions = [
  { id: 'draft', label: 'Сохранить черновик', icon: 'draft' },
  { id: 'schedule', label: 'Запланировать', icon: 'plan' },
] as const
const status = ref<HTMLElement>()
let observer: IntersectionObserver | undefined
let revision = 0

function connect() {
  channels.value = demoChannels
  post.channel = demoChannels[0].id
  nextTick(() => document.getElementById('channel')?.focus())
}
watch(post, () => {
  revision++
  success.value = undefined
  feedback.value = ''
  if (Object.keys(errors.value).length) {
    const next = validate(post)
    for (const key of Object.keys(errors.value) as (keyof Issues)[]) {
      if (!next[key]) delete errors.value[key]
      else errors.value[key] = next[key]
    }
  }
}, { flush: 'sync' })

async function upload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || saving.value) return
  fileError.value = ''
  reading.value = true
  try {
    if (!file.type.startsWith('image/')) throw new Error()
    const src = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = reader.onabort = reject
      reader.readAsDataURL(file)
    })
    const test = new Image()
    test.src = src
    await test.decode()
    post.imageName = file.name
    post.image = src
  } catch {
    fileError.value = 'Не удалось открыть изображение. Выберите другой файл.'
  } finally { reading.value = false }
}
function removeImage() {
  post.image = ''
  post.imageName = ''
  fileError.value = ''
  uploadButton.value?.focus({ preventScroll: true })
}
async function save(action: Action) {
  if (saving.value) return
  success.value = undefined
  feedback.value = ''
  errors.value = action === 'schedule' ? validate(post) : {}
  const first = Object.keys(errors.value)[0]
  if (first) {
    await nextTick()
    const input = document.getElementById(first === 'content' ? 'post' : first)
    input?.focus({ preventScroll: true })
    input?.scrollIntoView({ block: 'center' })
    return
  }
  const current = revision
  busy.value = action
  try {
    await Promise.all([props.storage.save(action, { ...post }), new Promise(resolve => setTimeout(resolve, 480))])
    if (revision !== current) return
    success.value = action
    feedback.value = action === 'draft' ? 'Черновик сохранён на этом устройстве' : 'Расписание сохранено в деморежиме'
  } catch {
    feedback.value = 'Не удалось сохранить данные. Проверьте доступ к хранилищу и свободное место в браузере.'
  } finally {
    busy.value = undefined
    await nextTick()
    if (feedback.value && status.value && status.value.getBoundingClientRect().bottom > window.innerHeight) {
      status.value.scrollIntoView({ block: 'nearest' })
    }
  }
}

function updateDay() { today.value = moscowDate() }
let midnightCheck: ReturnType<typeof setInterval>
onMounted(() => {
  midnightCheck = setInterval(updateDay, 15000)
  document.addEventListener('visibilitychange', updateDay)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.remove('waiting')
      entry.target.classList.add('appearing')
      observer?.unobserve(entry.target)
    }
  })
  document.querySelectorAll('[data-reveal]').forEach(section => {
    if (section.getBoundingClientRect().top >= window.innerHeight) {
      section.classList.add('waiting')
      observer?.observe(section)
    }
  })
})
onBeforeUnmount(() => {
  clearInterval(midnightCheck)
  document.removeEventListener('visibilitychange', updateDay)
  observer?.disconnect()
})
</script>

<template>
  <div id="top"></div>
  <SiteHeader active="publications"/>
  <main id="editor" class="container">
    <div class="page-title appearing">
      <h1>Новая публикация</h1>
      <TitleArt/>
    </div>
    <form class="workspace appearing" novalidate @submit.prevent="save('schedule')">
      <div class="fields">
        <section>
          <h2>Куда опубликовать</h2>
          <ChannelPicker v-model="post.channel" :channels="channels" :error="errors.channel" @connect="connect"/>
        </section>

        <section data-reveal>
          <h2><label for="post">Содержание</label></h2>
          <textarea id="post" v-model="post.text" class="field" rows="6" placeholder="Напишите текст поста…"
                    aria-label="Текст публикации" :aria-invalid="!!errors.content"
                    :aria-describedby="errors.content ? 'content-error' : undefined"></textarea>
          <div class="attachments">
            <input ref="fileInput" type="file" accept="image/*" hidden aria-label="Файл изображения" @change="upload"/>
            <button type="button" class="outline attach" ref="uploadButton" :disabled="saving"
                    :title="post.image ? 'Заменить изображение' : undefined" @click="fileInput?.click()">
              <Icon :name="reading ? 'spinner' : 'clip'" :class="{ spinning: reading }"/>Добавить изображение
            </button>
            <Transition name="fade">
              <div v-if="post.image" class="file">
                <button type="button" class="replace" aria-label="Заменить изображение" :title="post.imageName"
                        :disabled="saving" @click="fileInput?.click()">
                  <AttachmentImage :src="post.image" alt="" class="thumb"/>
                  <span>{{ post.imageName }}</span>
                </button>
                <button type="button" class="icon-btn" :disabled="saving" aria-label="Удалить изображение"
                        title="Удалить изображение" @click="removeImage"><Icon name="close"/></button>
              </div>
            </Transition>
          </div>
          <p v-if="fileError" class="error" role="alert"><Icon name="alert"/>{{ fileError }}</p>
          <p v-if="errors.content" id="content-error" class="error"><Icon name="alert"/>{{ errors.content }}</p>
        </section>

        <section data-reveal>
          <h2>Когда опубликовать</h2>
          <ScheduleFields v-model:date="post.date" v-model:time="post.time" :today="today" :issues="errors"/>
        </section>
      </div>
      <PostPreview :post="post" :selected="selected"/>
      <div class="finish" data-reveal>
        <p class="summary">{{ summary }}</p>
        <div class="actions">
          <button v-for="action of actions" :key="action.id" :class="action.id === 'draft' ? 'outline' : 'primary'"
                  :type="action.id === 'draft' ? 'button' : 'submit'" :disabled="saving" :aria-busy="busy === action.id"
                  @click="action.id === 'draft' && save('draft')">
            <Icon :name="busy === action.id ? 'spinner' : success === action.id ? 'check' : action.icon"
                  :class="{ spinning: busy === action.id }"/>
            {{ action.label }}
          </button>
        </div>
        <div ref="status" role="status" class="status">
          <Transition name="fade"><p v-if="feedback"><Icon :name="success ? 'check' : 'alert'"/>{{ feedback }}</p></Transition>
        </div>
      </div>
    </form>
  </main>
</template>
