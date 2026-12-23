<script setup lang="ts">
import { computed } from 'vue'
import { PhArrowSquareOut } from '@phosphor-icons/vue'
import { levelOf, type Picto } from '../utils/catalog'
import Sigil from './Sigil.vue'
const props = defineProps<{
  item: Picto, levels: Record<string, string>, equipped: boolean, lumina: boolean
}>()
defineEmits<{ level: [value: string], toggle: [kind: 'picto' | 'lumina'] }>()
const current = computed(() => levelOf(props.item, props.levels))
</script>

<template>
  <div class="line">
    <span class="with-icon"><Sigil v-if="item.numeric_id" :id="item.numeric_id" /> {{ item.type }}</span>
    <a v-if="item.full_url" :href="item.full_url" target="_blank" rel="noopener noreferrer">Guide <PhArrowSquareOut /></a>
  </div>
  <p>{{ item.effect }}</p>
  <template v-if="current">
    <label>Picto level
      <select :value="current.level" @change="$emit('level', ($event.target as HTMLSelectElement).value)">
        <option v-for="entry in item.attributes" :key="entry.level" :value="entry.level">
          Level {{ entry.level }} · {{ Object.entries(entry.attributes).map(([k, v]) => k + ' +' + v).join(' · ') }}
        </option>
      </select>
    </label>
    <div class="stats" aria-live="polite">
      <span v-for="(value, key) in current.attributes" :key="key">{{ key }} +{{ value }}</span>
    </div>
  </template>
  <p v-else>Level attributes unavailable.</p>
  <div class="line equip-actions">
    <button class="outlined" @click="$emit('toggle', 'picto')">{{ equipped ? 'Remove Picto' : 'Equip Picto' }}</button>
    <button class="outlined" @click="$emit('toggle', 'lumina')">{{ lumina ? 'Remove Lumina' : 'Add Lumina' }} · {{ item.cost }} LP</button>
  </div>
</template>
