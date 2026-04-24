<template>
  <div class="nuxt-error">
    <h1>{{ statusCode }} — {{ error?.message || 'Ошибка' }}</h1>
    <p v-if="statusCode === 403">Доступ запрещён. Недостаточно прав.</p>
    <p v-else-if="statusCode === 404">Страница не найдена.</p>
    <p v-else>Произошла ошибка.</p>
    <a href="/">На главную</a>
  </div>
</template>

<script setup lang="ts">
import { useError } from '#app'

const error = useError()
const statusCode = error.value?.statusCode ?? 500
</script>

<style scoped>
.nuxt-error {
  font-family: sans-serif;
  max-width: 640px;
  margin: 2rem auto;
}
</style>
