<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import Icon from '../components/Icon.vue'
import { links } from './content'

const menu = ref(false)
const toggle = ref<HTMLButtonElement>()
const header = ref<HTMLElement>()
const dialog = ref<HTMLDialogElement>()
const active = ref('')
function dismiss() {
  menu.value = false
}
function account() {
  if (menu.value) toggle.value?.focus()
  dismiss()
  dialog.value?.showModal()
}
function outside(event: Event) {
  if (!header.value?.contains(event.target as Node)) dismiss()
}
function escape() {
  if (menu.value) toggle.value?.focus()
  dismiss()
}
const sections: HTMLElement[] = []
function currentSection() {
  const y = window.innerHeight * .3
  const current = sections.find(section => {
    const rect = section.getBoundingClientRect()
    return rect.top <= y && rect.bottom >= y
  })
  active.value = current?.id ?? ''
}
onMounted(() => {
  for (const [id] of links) {
    const el = document.getElementById(id)
    if (el) sections.push(el)
  }
  currentSection()
  window.addEventListener('scroll', currentSection, { passive: true })
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', currentSection)
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('focusin', outside)
})
</script>

<template>
  <header ref="header" class="main-header" @keydown.esc="escape">
    <div class="wrap header-box">
      <a class="brand" aria-label="Synco — в начало" href="#top" @click="dismiss">
        <img src="/synco.png" alt="Synco" width="2172" height="724"/>
      </a>
      <button ref="toggle" type="button" class="nav-toggle icon-btn" aria-controls="header-links"
              :aria-expanded="menu" :aria-label="menu ? 'Закрыть меню' : 'Открыть меню'" @click="menu = !menu">
        <Icon :name="menu ? 'close' : 'menu'"/>
      </button>
      <nav id="header-links" class="nav-links" :class="{visible: menu}" aria-label="Основная навигация">
        <a v-for="[id, label] in links" :key="id" :href="'#' + id"
           :aria-current="id === active ? 'location' : undefined" @click="dismiss">{{ label }}</a>
        <button type="button" class="nav-login mobile-only" @click="account">Войти</button>
      </nav>
      <div class="header-actions">
        <button class="nav-login" @click="account">Войти</button>
        <button class="action fill start" @click="account">Начать <Icon name="diagonal"/></button>
      </div>
    </div>
  </header>
  <dialog ref="dialog" class="modal" aria-labelledby="account-message" @click.self="dialog?.close()">
    <div>
      <button class="icon-btn close-modal" aria-label="Закрыть" @click="dialog?.close()"><Icon name="close"/></button>
      <span class="eyebrow">Synco</span>
      <h2 id="account-message">Личный кабинет находится в разработке</h2>
      <p>Пока можно попробовать редактор без регистрации. Черновик сохранится в вашем браузере. Отправка в Telegram отключена.</p>
      <a href="/editor.html" class="action fill">Открыть редактор <Icon name="diagonal"/></a>
    </div>
  </dialog>
</template>
