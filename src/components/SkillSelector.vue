<script setup lang="ts">
import { computed, ref } from 'vue'
import { PhArrowRight } from '@phosphor-icons/vue'
import type { Character } from '../types'
import { skillIcon } from '../utils/catalog'
import Choice from './Choice.vue'

const props = defineProps<{ character: Character, selected: number[] }>()
defineEmits<{ select: [id: number], done: [] }>()
const query = ref('')
const skills = computed(() => props.character.skills.filter(skill =>
  (skill.name + ' ' + skill.effect).toLowerCase().includes(query.value.toLowerCase().trim())))
</script>

<template>
  <section class="workspace">
    <h1 class="sr-only">Skills</h1>
    <input type="search" v-model="query" placeholder="Search skills by name or effect…" aria-label="Search skills">
    <div class="line inventory-head">
      <span :class="{ warning: selected.length > 6 }">{{ selected.length }} of 6 selected</span>
      <button class="gold" @click="$emit('done')">Pictos &amp; Lumina <PhArrowRight /></button>
    </div>
    <div class="scroll rows">
      <div v-for="skill in skills" :key="skill.id" class="item skill">
        <button class="description" @click="$emit('select', skill.id)" :aria-pressed="selected.includes(skill.id)">
          <img class="sigil" :src="skillIcon(skill.id)" alt="" loading="lazy">
          <span><strong>{{ skill.name }}</strong><small>{{ skill.effect }}</small></span>
        </button>
        <span class="gold">{{ skill.cost }} AP</span>
        <Choice :label="'Skill · ' + skill.name" :selected="selected.includes(skill.id)" @click="$emit('select', skill.id)" />
      </div>
      <div v-if="!skills.length" class="empty">No matching skills. <button class="gold" @click="query = ''">Clear search</button></div>
    </div>
  </section>
</template>
