<script setup lang="ts">
import { PhUploadSimple } from '@phosphor-icons/vue'

const props = defineProps<{ popular?: boolean, welcome?: boolean }>()
const emit = defineEmits<{ share: [], edit: [] }>()

function goHome(event: MouseEvent) {
  if (props.popular || event.metaKey || event.ctrlKey) return
  event.preventDefault()
  emit('edit')
}
</script>

<template>
  <header class="masthead">
    <a class="brand" href="/" aria-label="Expedition 33 Builds" @click="goHome">
      <img src="/icon-192.png" alt=""> <span>Expedition 33 Builds</span>
    </a>
    <div class="rule"></div>
    <nav aria-label="Main">
      <a v-if="popular" href="/">Builds</a>
      <span v-else-if="welcome" class="current">Builds</span>
      <button v-else class="current" @click="$emit('edit')">Builds</button>
      <a href="/popular/" :class="{ current: popular }">Popular builds</a>
      <button v-if="!popular && !welcome" class="outlined share" @click="$emit('share')">
        <PhUploadSimple :size="23" weight="light" /> Share build
      </button>
    </nav>
  </header>
</template>
