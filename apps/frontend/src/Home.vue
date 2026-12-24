<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import Icon from './components/Icon.vue'
import MainHeader from './home/MainHeader.vue'
import Actions from './home/Actions.vue'
import HeroArt from './home/HeroArt.vue'
import Features from './home/Features.vue'
import EditorDemo from './home/EditorDemo.vue'
import CalendarDemo from './home/CalendarDemo.vue'
import Audience from './home/Audience.vue'
import { steps, questions, links } from './home/content'

const openFaq = ref<number | null>(null)
let observer: IntersectionObserver | undefined
onMounted(() => {
  if (location.hash) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }
  if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('entered')
      observer?.unobserve(entry.target)
    }
  }, { rootMargin: '0px 0px 36px 0px' })
  document.querySelectorAll('[data-in], .ruled').forEach(el => observer?.observe(el))
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div id="top"></div>
  <a class="skip" href="#main">К содержанию</a>
  <MainHeader/>
  <main id="main">
    <section class="hero">
      <div class="wrap hero-grid">
        <div class="intro">
          <div class="telegram-label">
            <span><Icon name="telegram"/></span>
            Планирование публикаций в Telegram
          </div>
          <h1><span>Ваши публикации</span> <span>выходят вовремя</span></h1>
          <p class="lead">Создавайте посты, выбирайте дату и время, а Synco позаботится об их публикации в Telegram. Все черновики и запланированные записи — в одном месте.</p>
          <Actions/>
        </div>
        <HeroArt/>
      </div>
    </section>
    <Features/>
    <section id="steps" class="block ruled">
      <div class="wrap">
        <div class="centered" data-in>
          <div class="eyebrow">Всего несколько шагов</div>
          <h2>От подготовки до публикации</h2>
          <p class="lead">Один раз подключите Telegram-канал — и планируйте публикации через Synco.</p>
        </div>
        <ol class="steps">
          <li v-for="([title, text, icon], i) in steps" :key="title" data-in :style="{ '--i': i }">
            <div class="num">0{{ i + 1 }}</div>
            <div class="step-point"><span><Icon :name="icon"/></span></div>
            <h3>{{ title }}</h3><p>{{ text }}</p>
          </li>
        </ol>
      </div>
    </section>
    <EditorDemo/>
    <CalendarDemo/>
    <Audience/>
    <section id="faq" class="block ruled">
      <div class="wrap faq-layout">
        <div data-in>
          <div class="eyebrow">Вопросы и ответы</div>
          <h2>Остались<br/> вопросы?</h2>
        </div>
        <div class="accordion">
          <div v-for="([question, answer], i) in questions" :key="question" class="qa" data-in>
            <h3>
              <button :aria-expanded="openFaq === i" :aria-controls="'answer-'+i" :id="'question-'+i"
                      @click="openFaq = openFaq === i ? null : i">
                {{ question }} <Icon name="plus"/>
              </button>
            </h3>
            <div class="answer" :id="'answer-'+i" :aria-labelledby="'question-'+i" role="region" :aria-hidden="openFaq !== i">
              <div><p>{{ answer }}</p></div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="final ruled">
      <div class="wrap centered">
        <div class="final-decor" aria-hidden="true">
          <div class="sample"><Icon name="plan"/>25 декабря</div>
          <img loading="lazy" src="/plane.png" alt=""/>
          <div class="sample"><Icon name="clock"/>10:00</div>
        </div>
        <div data-in>
          <h2>Освободите время<br/> для новых идей</h2>
          <p class="lead">Подготовьте публикацию заранее, выберите время — и возвращайтесь к своим задачам. Мы создаём Synco, чтобы посты выходили по расписанию.</p>
          <Actions/>
        </div>
      </div>
    </section>
  </main>
  <footer class="ruled">
    <div class="wrap">
      <div class="foot">
        <div>
          <a class="brand" aria-label="Synco — в начало" href="#top">
            <img loading="lazy" src="/synco.png" alt="Synco" width="2172" height="724"/>
          </a>
          <p>Сервис для подготовки и планирования публикаций.</p>
        </div>
        <nav class="nav-links" aria-label="В нижней части страницы">
          <a v-for="[id, label] in links" :key="id" :href="'#' + id">{{ label }}</a>
        </nav>
      </div>
      <div class="copyright">© 2026 Synco</div>
    </div>
  </footer>
</template>
