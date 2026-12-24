<script setup lang="ts">
import { audiences } from './content'
import TitleArt from '../components/TitleArt.vue'
</script>
<template>
  <section id="audience" class="block ruled">
    <div class="wrap">
      <div class="headline-split">
        <div data-in>
          <div class="eyebrow">Для кого Synco</div>
          <h2>Когда публикации —<br/> часть ваших задач</h2>
        </div>
        <p data-in class="lead">Synco подойдёт тем, кто ведёт Telegram-канал и хочет готовить публикации заранее.</p>
      </div>
      <div class="audience-list">
        <article v-for="([title, text], i) in audiences" :key="title" data-in :style="{ '--i': i }">
          <div class="cover" aria-hidden="true">
            <template v-if="i === 0"><img loading="lazy" src="/peak.jpg" alt=""/><span>В горах</span></template>
            <template v-if="i === 1">
              <svg viewBox="0 0 300 192" fill="none" stroke="currentColor">
                <g transform="translate(200,88) rotate(-35)">
                  <ellipse v-for="n in 25" :key="n" rx="97" ry="42" :transform="'rotate('+ n*7.2 +')'"/>
                </g>
              </svg>
              <span>Открытая<br/>встреча</span>
            </template>
            <template v-if="i === 2"><div class="wave-cover"><TitleArt/></div><span>О звуке</span></template>
            <img v-if="i === 3" loading="lazy" src="/chess.jpg" alt=""/>
          </div>
          <h3>{{ title }}</h3>
          <p>{{ text }}</p>
        </article>
      </div>
    </div>
  </section>
</template>
