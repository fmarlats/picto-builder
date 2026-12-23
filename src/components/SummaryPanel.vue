<script setup lang="ts">
import { computed, ref } from 'vue'
import { PhArrowLeft, PhArrowSquareOut } from '@phosphor-icons/vue'
import { levelOf, pictos, type Picto } from '../utils/catalog'
import type { Character, SkillItem } from '../types'
import PictoPopover from './PictoPopover.vue'
import SkillPopover from './SkillPopover.vue'
import { highlightNamesInComment } from '../utils/commentHighlighter'

const props = defineProps<{
  character?: Character
  skills: SkillItem[]
  equipped: Picto[]
  luminas: Picto[]
  cost: number
  levels: Record<string, string>
  stats: {name: string, value: string | number}[]
  title: string
  comment: string
}>()
defineEmits<{ back: [], edit: [], reset: [], inspect: [item: Picto] }>()
const highlighted = computed(() => highlightNamesInComment(props.comment, pictos, (props.character?.skills ?? [])))
const hover = ref<{picto?: Picto, skill?: SkillItem, x: number, y: number}>()
function showHint(e: MouseEvent) {
  const { pictoId, skillId } = (e.target as HTMLElement).dataset
  hover.value = {
    x: e.clientX, y: e.clientY,
    picto: pictoId ? pictos.find(p => p.id === pictoId) : undefined,
    skill: skillId ? (props.character?.skills ?? []).find(s => s.id === Number(skillId)) : undefined,
  }
}
</script>

<template>
  <section class="workspace summary">
    <h1>{{ title || 'Build summary' }}</h1>
    <div class="line actions">
      <button class="gold" @click="$emit('back')"><PhArrowLeft /> Edit loadout</button>
      <button @click="$emit('edit')">{{ title || comment ? 'Edit' : 'Add' }} build details</button>
      <button @click="$emit('reset')">Reset build</button>
    </div>
    <div class="scroll rows">
      <p v-if="comment" class="notes" v-html="highlighted" @mouseover="showHint" @mouseleave="hover = undefined"></p>
      <PictoPopover v-if="hover?.picto" :key="hover.picto.id" :picto="hover.picto" :position="hover" />
      <SkillPopover v-if="hover?.skill" :key="hover.skill.id" :skill="hover.skill" :position="hover" />
      <h2>{{ character?.name ?? 'No character' }} · Skills {{ skills.length }}/6</h2>
      <p v-if="!skills.length">No skills selected</p>
      <article v-for="skill in skills" :key="skill.id">
        <div class="line">
          <strong>{{ skill.name }} · {{ skill.cost }} AP</strong>
          <a v-if="skill.full_url" :href="skill.full_url" :aria-label="skill.name + ' guide'" target="_blank" rel="noopener noreferrer"><PhArrowSquareOut /></a>
        </div>
        <p>{{ skill.effect }}</p>
      </article>
      <template v-for="group in [{name: 'Pictos', items: equipped}, {name: 'Luminas', items: luminas}]" :key="group.name">
        <h2>{{ group.name }} {{ group.name === 'Pictos' ? equipped.length + '/3' : cost + ' LP' }}</h2>
        <div v-if="group.name === 'Pictos' && equipped.length > 1 && stats.length" class="stats">
          <span v-for="stat in stats" :key="stat.name">{{ stat.name }} +{{ stat.value }}</span>
        </div>
        <p v-if="!group.items.length">No {{ group.name.toLowerCase() }} selected</p>
        <article v-for="item in group.items" :key="item.id">
          <div class="line">
            <button @click="$emit('inspect', item)">
              <strong>{{ item.name }}</strong>
              <span v-if="group.name === 'Luminas'">{{ item.cost }} LP</span>
              <span v-else-if="levelOf(item, levels)">Lv. {{ levelOf(item, levels)?.level }}</span>
            </button>
            <a v-if="item.full_url" :href="item.full_url" :aria-label="item.name + ' guide'" target="_blank" rel="noopener noreferrer"><PhArrowSquareOut /></a>
          </div>
          <p>{{ item.effect }}</p>
          <div v-if="group.name === 'Pictos'" class="stats">
            <span v-for="(value, key) in levelOf(item, levels)?.attributes" :key="key">{{ key }} +{{ value }}</span>
          </div>
        </article>
      </template>
    </div>
  </section>
</template>
