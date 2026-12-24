<script setup lang="ts">
defineProps<{ src: string, alt: string }>()
</script>

<template>
  <div class="picture">
    <Transition name="fade" appear>
      <img :key="src" :src="src" :alt="alt" />
    </Transition>
  </div>
</template>
