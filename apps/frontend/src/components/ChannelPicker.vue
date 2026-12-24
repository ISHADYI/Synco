<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Channel } from '../publication'
import Icon from './Icon.vue'

const model = defineModel<string>({ required: true })
const props = defineProps<{ channels: Channel[], error?: string }>()
defineEmits<{ connect: [] }>()
const selected = computed(() => props.channels.find(c => c.id === model.value))
const open = ref(false)
const root = ref<HTMLElement>()
const trigger = ref<HTMLButtonElement>()
const options = ref<HTMLElement>()
const active = ref(0)

function close() { open.value = false }
function choose(value: string) {
  model.value = value
  close()
  trigger.value?.focus({ preventScroll: true })
}
function navigate(index: number) {
  const count = props.channels.length + 1
  active.value = (index + count) % count
  nextTick(() => options.value?.querySelectorAll('button')[active.value]?.focus({ preventScroll: true }))
}
function toggle() {
  if (open.value) return close()
  open.value = true
  const index = props.channels.findIndex(c => c.id === model.value)
  navigate(index < 0 ? 0 : index)
}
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
  <div ref="root" class="channel-picker" @keydown.esc.prevent="close(); trigger?.focus()">
    <template v-if="channels.length">
      <button id="channel" ref="trigger" class="channel field" type="button" aria-haspopup="listbox"
              :aria-expanded="open" :aria-invalid="!!error" aria-controls="channels"
              :aria-describedby="error ? 'channel-error' : undefined"
              @click="toggle" @keydown.down.prevent="toggle" @keydown.up.prevent="toggle">
        <span class="telegram"><Icon name="telegram"/></span>
        <span class="channel-copy">
          <strong>{{ selected?.name ?? 'Выберите канал' }}</strong>
          <span>Telegram<template v-if="selected"> · <span class="mono">{{ selected.handle }}</span></template></span>
        </span>
        <Icon class="chevron" :class="{ flipped: open }" name="down"/>
      </button>
      <Transition name="drop">
        <div v-if="open" id="channels" ref="options" class="popover channel-options" role="listbox"
             aria-label="Подключённые каналы" @keydown.down.prevent="navigate(active + 1)"
             @keydown.up.prevent="navigate(active - 1)" @keydown.home.prevent="navigate(0)"
             @keydown.end.prevent="navigate(channels.length)">
          <button v-for="(item, i) of channels" :key="item.id" class="channel" type="button"
                  role="option" :aria-selected="model === item.id" :tabindex="i === active ? 0 : -1"
                  @click="choose(item.id)">
            <span class="telegram"><Icon name="telegram"/></span>
            <span class="channel-copy"><strong>{{ item.name }}</strong><span class="mono">{{ item.handle }}</span></span>
            <Icon v-if="model === item.id" name="check" />
          </button>
          <button type="button" role="option" :aria-selected="!model"
                  :tabindex="active === channels.length ? 0 : -1" class="no-channel" @click="choose('')">
            {{ selected ? 'Снять выбор' : 'Без канала' }}
            <Icon v-if="!model" name="check"/>
          </button>
        </div>
      </Transition>
    </template>
    <div v-else class="empty-channels field">
      Каналов пока нет
      <button id="channel" type="button" class="outline" @click="$emit('connect')">
        <Icon name="plus"/>Подключить Telegram-канал
      </button>
    </div>
    <p v-if="error" id="channel-error" class="error"><Icon name="alert"/>{{ error }}</p>
  </div>
</template>
