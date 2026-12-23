<script setup lang="ts">
import { computed, inject } from 'vue'
import { useHead } from '@unhead/vue'
import SiteFooter from '../components/SiteFooter.vue'
import Masthead from '../components/Masthead.vue'
import PopularBuildCard from '../components/PopularBuildCard.vue'
import type { PopularBuild } from '../types'

// Inject popular builds from parent (if provided)
const injectedBuilds = inject<PopularBuild[]>('popularBuilds', [])

// Props for the popular builds array (fallback)
const props = defineProps<{
  popularBuilds?: PopularBuild[]
}>()

// Builds resolved synchronously so the cards are pre-rendered during SSG
const builds = computed<PopularBuild[]>(() =>
  injectedBuilds.length > 0 ? injectedBuilds : (props.popularBuilds || [])
)

// Per-route SEO, baked into the static HTML via useHead
const title = 'Popular Builds - Expedition 33 Builds'
const description = 'Discover the most popular and effective Expedition 33 character builds created by the community. Find inspiration for your next character build with proven strategies and combinations.'

useHead({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'twitter:title', content: title },
    { property: 'twitter:description', content: description },
  ],
  link: [
    { rel: 'canonical', href: 'https://www.expedition33builds.com/popular/' },
  ],
})
</script>

<template>
  <div class="app">
    <Masthead popular />
    <main class="popular scroll">
      <h1>Popular builds</h1>
      <PopularBuildCard v-for="build in builds" :key="build.id" :build="build" />
      <p v-if="!builds.length">No builds available.</p>
    </main>
    <SiteFooter />
  </div>
</template>
