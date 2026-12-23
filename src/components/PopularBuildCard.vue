<script setup lang="ts">
import { PhArrowRight, PhArrowSquareOut } from '@phosphor-icons/vue'
import { characters, portrait } from '../utils/catalog'
import { decodeStateFromURL } from '../utils/buildCodec'
import type { PopularBuild } from '../types'

const { build } = defineProps<{ build: PopularBuild }>()
const state = decodeStateFromURL(build.encodedBuild)
const character = characters.find(c => c.id === state.selectedCharacterId)
const href = '/?b=' + encodeURIComponent(build.title) + '&summary=true#' + build.encodedBuild
</script>

<template>
  <article class="popular-row">
    <a :href="href">
      <img v-if="character" :src="portrait(character.name)" alt="">
      <div>
        <h2>{{ build.title.replaceAll('/', '/\u200b') }}</h2>
        <p>{{ build.description }}</p>
        <small>{{ character?.name }} · {{ build.tags?.join(' / ') }} · {{ build.author }} · {{ build.createdAt }}</small>
      </div>
      <PhArrowRight />
    </a>
    <a v-if="build.source" :href="build.source" target="_blank" rel="noopener noreferrer">Source <PhArrowSquareOut /></a>
  </article>
</template>
