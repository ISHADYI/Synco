import { createApp } from 'vue'
import App from './App.vue'
import { connectStorage } from './storage'
import { demoPost } from './publication'
import './style.css'

async function start() {
  const storage = await connectStorage()
  let initial
  let warning = ''
  try {
    initial = await storage.restore()
  } catch {
    warning = 'Не удалось прочитать сохранённые данные. Проверьте доступ к хранилищу браузера.'
  }
  createApp(App, { storage, initial: initial ?? demoPost(), warning }).mount('#app')
}
void start()
