<script setup lang="ts">
// A single ribbon twisting through the heading grid.
const strands = Array.from({ length: 29 }, (_, i) => {
  const t = i / 28
  return 'M0 ' + (94 - 70*t) +
    ' C116 ' + (90 + 44*t) + ' 130 ' + (-40 + 96*t) + ' 254 ' + (29 + 32*t) +
    ' S385 ' + (162 - 114*t) + ' 538 ' + (19 + 68*t)
})
</script>

<template>
  <svg class="title-art" viewBox="0 0 538 116" fill="none" aria-hidden="true" preserveAspectRatio="none">
    <defs>
      <linearGradient id="wire">
        <stop stop-color="#ACACAC" stop-opacity="0"/>
        <stop offset=".24" stop-color="#ACACAC" stop-opacity=".85"/>
        <stop offset=".56" stop-color="#F4F3EF"/>
        <stop offset="1" stop-color="#ACACAC" stop-opacity=".38"/>
      </linearGradient>
    </defs>
    <path v-for="d in strands" :key="d" :d="d" stroke="url(#wire)" stroke-width=".8" />
  </svg>
</template>
