<script setup lang="ts">
import { PhArrowRight } from '@phosphor-icons/vue'
import { characters, portrait } from '../utils/catalog'

defineEmits<{ choose: [id?: number] }>()
</script>

<template>
  <main class="welcome scroll">
    <div class="welcome-content">
      <h1>Select a character</h1>
      <div class="party">
        <button v-for="c in characters" :key="c.id" @click="$emit('choose', c.id)">
          <img :src="portrait(c.name)" alt="">
          <strong>{{ c.name }}</strong>
        </button>
      </div>
      <button class="browse" @click="$emit('choose')">Browse Pictos &amp; Lumina <PhArrowRight /></button>
    </div>
  </main>
</template>
