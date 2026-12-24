<script setup lang="ts">
import Icon from '../components/Icon.vue'
import { features } from './content'
</script>

<template>
  <section id="features" class="block ruled">
    <div class="wrap">
      <div class="headline-split">
        <div data-in>
          <div class="eyebrow">Возможности Synco</div>
          <h2>От идеи до публикации —<br/> в одном месте</h2>
        </div>
        <div data-in>
          <p class="lead">Подготовьте пост, выберите время и следите за его статусом, не теряя публикации среди заметок и сообщений.</p>
          <p class="note">Возможности, которые мы готовим для первой версии</p>
        </div>
      </div>
      <div class="features">
        <article v-for="([title, description], i) in features" :key="title" class="feature" data-in :style="{ '--i': i % 2 }">
          <div class="feature-art" aria-hidden="true">
            <div v-if="i === 0" class="sample compose-sample">
              <div><Icon name="type"/><b>Анонс похода</b><i></i><Icon name="clip"/></div>
              <img src="/peak.jpg" alt="" loading="lazy"/>
            </div>
            <div v-else-if="i === 1" class="sample clock-sample">
              <div>09 <span>59</span></div>
              <div>10 <span>00</span></div>
              <div>11 <span>01</span></div>
            </div>
            <div v-else-if="i === 2" class="draft-sample">
              <div class="sample"><Icon name="draft"/>Встреча в пятницу</div>
              <div class="sample"><Icon name="draft"/>Анонс турнира</div>
              <div class="sample"><Icon name="draft"/>Планы на неделю <Icon name="pen"/></div>
            </div>
            <div v-else class="state-sample">
              <span class="sample"><Icon name="clock"/>Запланирован</span>
              <span class="sample"><Icon name="tick"/>Опубликован</span>
              <span class="sample"><Icon name="alert"/>Ошибка отправки</span>
            </div>
          </div>
          <div class="feature-copy">
            <div class="index mono">0{{ i + 1 }}</div>
            <h3>{{ title }}</h3>
            <p>{{ description }}</p>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
