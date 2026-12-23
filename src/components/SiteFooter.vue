<script setup lang="ts">
import { PhGithubLogo } from '@phosphor-icons/vue'
import { ref } from 'vue'
import DialogBox from './DialogBox.vue'
import HowToUse from './HowToUse.vue'

const help = ref(false)
</script>

<template>
  <footer class="site-footer">
    <span>Fan-made tool <span class="byline">· Made in Paris “Lumière”, France</span></span>
    <div>
      <button @click="help = true">How to use</button>
      <a href="https://github.com/fmarlats/picto-builder" target="_blank" rel="noopener noreferrer">
        <PhGithubLogo aria-hidden="true" /> GitHub
      </a>
      <a href="mailto:github@marlats.com?subject=Error%20Report%20-%20Picto%20Builder" title="github@marlats.com">Report an error</a>
    </div>
  </footer>
  <DialogBox v-if="help" title="How to use" @close="help = false"><HowToUse /></DialogBox>
</template>
