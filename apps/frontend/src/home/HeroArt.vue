<script setup lang="ts">
import Icon from '../components/Icon.vue'
</script>

<template>
  <figure class="hero-art" aria-label="Пример интерфейса Synco">
    <div class="art-canvas">
      <svg class="flight-path" viewBox="0 0 600 540" fill="none" aria-hidden="true">
        <path d="M22 382 C-39 210 157 98 378 146 S708 389 467 432 S67 441 104 300 S451 37 525 101" />
      </svg>
      <div class="post-visual">
        <div class="mini-head">
          <span class="peak-mark" aria-hidden="true">
            <svg viewBox="0 0 34 34" fill="currentColor">
              <path d="M2 25 12 9l2.7 4.3L7.5 25zm8 0L21 6l11 19H17l4-7 2 3h2L21 14l-6.5 11Z"/>
            </svg>
          </span>
          <div><strong>Выше облаков</strong><small>Telegram-канал</small></div>
          <span aria-hidden="true" class="ellipsis"><i></i><i></i><i></i></span>
        </div>
        <div class="visual-image">
          <img class="peak-image" src="/peak.jpg" alt="Заснеженная вершина горы над облаками" width="1774" height="887" fetchpriority="high"/>
          <div class="floating-check"><Icon name="tick"/>Запланирован</div>
        </div>
        <div class="mini-body">
          <strong>Рассвет в горах</strong>
          <p>В эту субботу идём встречать рассвет. Делимся маршрутом и списком вещей.</p>
        </div>
        <div class="floating-time">
          <Icon name="calendar"/>25 декабря <i></i><Icon name="clock"/>10:00
        </div>
      </div>
      <img class="silver-plane" alt="" width="1254" height="1260" src="/plane.png" fetchpriority="high"/>
    </div>
    <figcaption>Пример интерфейса</figcaption>
  </figure>
</template>
