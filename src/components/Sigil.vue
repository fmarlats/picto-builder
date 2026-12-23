<script setup lang="ts">
import { pictoIcon } from '../utils/catalog'

defineProps<{ id: number }>()
</script>

<template>
  <img class="sigil" :src="pictoIcon(id)" alt="" loading="lazy">
</template>
