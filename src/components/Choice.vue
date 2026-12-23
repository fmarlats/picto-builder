<script setup lang="ts">
import { PhCheck, PhDiamond } from '@phosphor-icons/vue'
defineProps<{ label: string, selected: boolean, cost?: number }>()
</script>

<template>
  <button class="choice" :aria-label="label" :aria-pressed="selected" :title="label">
    <span class="diamond">
      <PhDiamond :weight="selected ? 'fill' : 'regular'" />
      <PhCheck v-if="selected" class="tick" weight="bold" />
    </span>
    <span v-if="cost !== undefined" class="price">{{ cost }}</span>
  </button>
</template>
