<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { PhCaretDown, PhFunnel, PhX } from '@phosphor-icons/vue'
import { levelOf, pictos, type Picto } from '../utils/catalog'
import Choice from './Choice.vue'
import Sigil from './Sigil.vue'
import DialogBox from './DialogBox.vue'

const props = defineProps<{ equipped: string[], luminas: string[], levels: Record<string, string> }>()
defineEmits<{ inspect: [item: Picto], toggle: [id: string, kind: 'picto' | 'lumina'] }>()

const search = ref<HTMLInputElement>()
defineExpose({ clear, focusSearch: () => nextTick(() => search.value?.focus()) })
const query = ref('')
const type = ref('All types')
const selectedOnly = ref(false)
const sort = ref('name')
const options = ref(false)
const list = ref<HTMLElement>()
const mounted = ref(false)
onMounted(() => { mounted.value = true })
watch([query, type, selectedOnly, sort], () => list.value?.scrollTo(0, 0))

const results = computed(() => {
  const term = query.value.toLowerCase().trim()
  const items = pictos.filter(p =>
    (!selectedOnly.value || props.equipped.includes(p.id) || props.luminas.includes(p.id))
    && (type.value === 'All types' || p.type.toLowerCase().includes(type.value.toLowerCase()))
    && (!term || p.name.toLowerCase().includes(term) || p.effect.toLowerCase().includes(term)))
  const level = (item: Picto) => Number(levelOf(item, props.levels)?.level ?? 0)
  return items.sort((a, b) => {
    if (sort.value === 'cost') return a.cost - b.cost
    if (sort.value === 'cost-desc') return b.cost - a.cost
    if (sort.value === 'level') return level(a) - level(b)
    if (sort.value === 'level-desc') return level(b) - level(a)
    if (sort.value === 'name-desc') return b.name.localeCompare(a.name, 'en')
    if (term) {
      // Prioritize an exact first word, then names, then effect-only matches.
      const rank = (name: string) => {
        const lower = name.toLowerCase()
        if (lower === term || lower.startsWith(term + ' ')) return 0
        return lower.includes(term) ? 1 : 2
      }
      const difference = rank(a.name) - rank(b.name)
      if (difference) return difference
    }
    return a.name.localeCompare(b.name, 'en')
  })
})

function clear() {
  query.value = ''
  type.value = 'All types'
  selectedOnly.value = false
  sort.value = 'name'
}
</script>

<template>
  <section class="workspace inventory">
    <h1 class="sr-only">Pictos &amp; Lumina</h1>
    <div class="filters">
      <div class="search">
        <input ref="search" v-model="query" type="search" placeholder="Name or effect…" aria-label="Search Pictos" />
        <button v-if="query" aria-label="Clear search" @click="query = ''"><PhX :size="22" /></button>
      </div>
      <label class="select">
        <select v-model="type" aria-label="Picto type">
          <option v-for="name in ['All types', 'Offensive', 'Defensive', 'Support']" :key="name">{{ name }}</option>
        </select>
        <PhCaretDown />
      </label>
    </div>
    <div class="columns inventory-head">
      <div class="result-count">
        <span aria-live="polite">{{ results.length === pictos.length ? 'Showing all' : 'Showing ' + results.length + ' of' }} {{ pictos.length }} pictos</span>
        <button class="sort" :class="{ gold: selectedOnly || sort !== 'name' }" aria-label="Filter and sort" title="Filter and sort" @click="options = true">
          <PhFunnel :size="19" :weight="selectedOnly || sort !== 'name' ? 'fill' : 'regular'" />
          <span v-if="selectedOnly">Selected</span>
        </button>
      </div>
      <span>Picto</span><span>Lumina</span>
    </div>
    <div class="scroll rows" ref="list">
      <div v-if="!results.length" class="empty">
        <p>No matching pictos.</p><button class="outlined" @click="clear">Clear filters</button>
      </div>
      <!-- Keep the pre-rendered page light. Mount the rest of the catalog on hydration. -->
      <div v-for="item in mounted ? results : results.slice(0, 14)" :key="item.id" class="columns item">
        <button class="description" :aria-label="'Details and level for ' + item.name" @click="$emit('inspect', item)">
          <Sigil v-if="item.numeric_id" :id="item.numeric_id" />
          <span>
            <strong>{{ item.name }} <PhCaretDown class="inspect-hint" /></strong>
            <span v-if="equipped.includes(item.id) && levelOf(item, levels)" class="mobile-level">Lv. {{ levelOf(item, levels)?.level }}</span>
            <small>{{ item.effect }}</small>
          </span>
        </button>
        <Choice :selected="equipped.includes(item.id)" :label="'Picto · ' + item.name" @click="$emit('toggle', item.id, 'picto')" />
        <div class="lp">
          <Choice :cost="item.cost" :selected="luminas.includes(item.id)" :label="'Lumina · ' + item.name + ' · ' + item.cost + ' LP'" @click="$emit('toggle', item.id, 'lumina')" />
        </div>
      </div>
    </div>
    <DialogBox v-if="options" title="Filter and sort" @close="options = false">
      <label>Sort by
        <select v-model="sort">
          <option value="name">Name (A–Z)</option><option value="name-desc">Name (Z–A)</option>
          <option value="level">Level (low to high)</option><option value="level-desc">Level (high to low)</option>
          <option value="cost">Lumina cost (low to high)</option><option value="cost-desc">Lumina cost (high to low)</option>
        </select>
      </label>
      <label class="check"><input type="checkbox" v-model="selectedOnly"> Show selected only</label>
      <div class="line"><button @click="clear">Reset filters</button><button class="primary" @click="options = false">Show {{ results.length }} pictos</button></div>
    </DialogBox>
  </section>
</template>
