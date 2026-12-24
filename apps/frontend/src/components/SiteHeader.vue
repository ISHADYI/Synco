<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Icon from './Icon.vue'

defineProps<{ active: 'home' | 'publications' }>()
const menu = ref(false)
const notice = ref('')
const header = ref<HTMLElement>()
const toggle = ref<HTMLButtonElement>()
let timer: ReturnType<typeof setTimeout>

function dismiss() {
  menu.value = false
  notice.value = ''
  clearTimeout(timer)
}
function future(message: string) {
  if (menu.value) toggle.value?.focus()
  dismiss()
  notice.value = message
  timer = setTimeout(dismiss, 3800)
}
function outside(event: Event) {
  if (!header.value?.contains(event.target as Node)) dismiss()
}
function escape() {
  if (menu.value) toggle.value?.focus()
  dismiss()
}
onMounted(() => {
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('focusin', outside)
})
</script>

<template>
  <header ref="header" class="site-header" @keydown.esc="escape">
    <div class="container header-inner">
      <a class="wordmark" href="/" aria-label="Synco — главная" @click="dismiss">
        <img src="/synco.png" alt="Synco" width="2172" height="724" />
      </a>
      <button type="button" class="outline login" @click="future('Вход в аккаунт появится позже')">
        <Icon name="login" />Войти
      </button>
      <button ref="toggle" type="button" class="icon-btn menu-toggle"
              :aria-label="menu ? 'Закрыть меню' : 'Открыть меню'" :aria-expanded="menu"
              aria-controls="primary-nav" @click="menu = !menu; notice = ''">
        <Icon :name="menu ? 'close' : 'menu'" />
      </button>
      <nav id="primary-nav" :class="{ 'is-open': menu }" aria-label="Основная навигация">
        <a href="/" :aria-current="active === 'home' ? 'page' : undefined" @click="dismiss">Главная</a>
        <a href="#editor" :aria-current="active === 'publications' ? 'page' : undefined"
           @click="dismiss">Публикации</a>
      </nav>
      <Transition name="drop">
        <div v-if="notice" class="notice popover" role="status">
          {{ notice }}
          <button type="button" class="icon-btn" aria-label="Закрыть" @click="dismiss"><Icon name="close"/></button>
        </div>
      </Transition>
    </div>
  </header>
  <p class="container demo-note">Деморежим. Изменения сохраняются в этом браузере. Посты в Telegram не отправляются.</p>
</template>

<style scoped>
.demo-note { margin-top: 20px; font-size: .9rem; line-height: 1.5; color: #bfbfbf }
</style>
