<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useHead } from '@unhead/vue'
import { PhCaretDown, PhPlus, PhX } from '@phosphor-icons/vue'
import { characters, skillIcon, levelOf, portrait, selectedItems, totalStats, type Picto as Item } from '../utils/catalog'
import { decodeStateFromURL, encodeStateToURL } from '../utils/buildCodec'
import { createUrlWithSlug, extractSlugFromPath, shouldShowSummaryTab } from '../utils/urlUtils'
import Masthead from '../components/Masthead.vue'
import Inventory from '../components/Inventory.vue'
import Picto from '../components/Picto.vue'
import DialogBox from '../components/DialogBox.vue'
import Sigil from '../components/Sigil.vue'
import SiteFooter from '../components/SiteFooter.vue'
import CharacterSelector from '../components/CharacterSelector.vue'
import SkillSelector from '../components/SkillSelector.vue'
import SummaryPanel from '../components/SummaryPanel.vue'

type Page = 'welcome' | 'inventory' | 'skills' | 'summary'
type Modal = 'character' | 'details' | 'share' | 'reset' | 'item'
const page = ref<Page>('welcome')
const modal = ref<Modal>()
const inspected = ref<Item>()
const draftTitle = ref('')
const draftComment = ref('')
const link = ref('')
const copyState = ref('Copy link')
const linkField = ref<HTMLInputElement>()
const build = ref(decodeStateFromURL(''))
const character = computed(() => characters.find(c => c.id === build.value.selectedCharacterId))
const skillIds = computed(() => build.value.selectedSkillIds ?? [])
const skills = computed(() => skillIds.value
  .map(id => character.value?.skills.find(s => s.id === id))
  .filter(s => s !== undefined))
const equipped = computed(() => selectedItems(build.value.pictoSelectedPictos))
const luminas = computed(() => selectedItems(build.value.luminaSelectedPictos))
const cost = computed(() => luminas.value.reduce((sum, p) => sum + p.cost, 0))
const stats = computed(() => totalStats(equipped.value, build.value.selectedLevels))
const overLimit = computed(() => skills.value.length > 6 || equipped.value.length > 3)
const title = computed(() => build.value.buildTitle ? build.value.buildTitle + ' - Expedition 33 Builds' : 'Expedition 33 Builds')
const description = computed(() => build.value.buildTitle
  ? build.value.buildTitle + ' — ' + (character.value?.name ?? 'Character') + ' build with ' + equipped.value.length + ' Pictos and ' + luminas.value.length + ' Luminas.'
  : 'Create, customize, and share your Expedition 33 character builds. Choose skills, Pictos and Luminas, including DLC Pictos.')

useHead({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'twitter:title', content: title },
    { property: 'twitter:description', content: description },
  ],
  link: [{ rel: 'canonical', href: 'https://www.expedition33builds.com/' }],
})

function restore() {
  modal.value = undefined
  build.value = decodeStateFromURL(location.hash.slice(1))
  build.value.buildTitle ||= extractSlugFromPath(location.search)
  if (shouldShowSummaryTab(location.search)) page.value = 'summary'
  else page.value = location.hash ? 'inventory' : 'welcome'
}

onMounted(() => {
  restore()
  window.addEventListener('popstate', restore)
})
onUnmounted(() => window.removeEventListener('popstate', restore))

function shareLink() {
  const hash = encodeStateToURL(build.value)
  return createUrlWithSlug(build.value.buildTitle || '', hash)
}

function save() {
  const url = shareLink()
  if (url !== location.href) history.pushState({}, '', url)
}

function browse() {
  page.value = 'inventory'
  inventory.value?.focusSearch()
}
const inventory = ref<InstanceType<typeof Inventory>>()

function openSkills() {
  if (character.value) page.value = 'skills'
  else modal.value = 'character'
}

function choose(id?: number) {
  if (id !== character.value?.id) {
    build.value.selectedSkillIds = []
    build.value.selectedCharacterId = id
    save()
  }
  modal.value = undefined
  page.value = id ? 'skills' : 'inventory'
}

function toggleSkill(id: number) {
  build.value.selectedSkillIds = skillIds.value.includes(id)
    ? skillIds.value.filter(s => s !== id) : [...skillIds.value, id]
  save()
}

function toggle(id: string, kind: 'picto' | 'lumina') {
  const state = build.value
  const remove = (kind === 'picto' ? state.pictoSelectedPictos : state.luminaSelectedPictos).includes(id)
  state.pictoSelectedPictos = state.pictoSelectedPictos.filter(p => p !== id)
  state.luminaSelectedPictos = state.luminaSelectedPictos.filter(p => p !== id)
  if (!remove) {
    if (kind === 'picto') state.pictoSelectedPictos.push(id)
    else state.luminaSelectedPictos.push(id)
  }
  modal.value = undefined
  save()
}

function inspect(item: Item) {
  inspected.value = item
  modal.value = 'item'
}

function level(value: string) {
  if (!inspected.value) return
  build.value.selectedLevels[inspected.value.id] = value
  save()
}

function editDetails() {
  draftTitle.value = build.value.buildTitle || ''
  draftComment.value = build.value.comment || ''
  modal.value = 'details'
}

function saveDetails() {
  build.value.buildTitle = draftTitle.value.trim()
  build.value.comment = draftComment.value.trim()
  save()
  modal.value = undefined
}

function reset() {
  inventory.value?.clear()
  history.pushState({}, '', '/')
  restore()
}

function share() {
  link.value = shareLink()
  copyState.value = 'Copy link'
  modal.value = 'share'
}

async function copy() {
  try {
    await navigator.clipboard.writeText(link.value)
    copyState.value = 'Copied'
  } catch {
    linkField.value?.select()
    copyState.value = 'Select and copy manually'
  }
}
</script>

<template>
  <div class="app">
    <Masthead :welcome="page === 'welcome'" @share="share" @edit="page !== 'welcome' && (page = 'inventory')" />
    <CharacterSelector v-if="page === 'welcome'" @choose="choose" />
    <main v-else class="planner">
      <aside class="loadout scroll" aria-label="Current build">
        <img v-if="character" :src="portrait(character.name)" class="portrait" fetchpriority="high" alt="">
        <div class="ledger">
          <button class="character" :aria-label="character ? 'Change character' : 'Select a character'" @click="modal = 'character'">
            {{ character?.name || 'Select a character' }} <PhCaretDown :size="25" />
          </button>
          <div class="sections" :class="{ compact: skills.length + equipped.length + luminas.length > 4 }">
            <section>
              <button class="section-link" :class="{ active: page === 'skills', warning: skills.length > 6 }" @click="openSkills">
                Skills <span>{{ skills.length }}/6</span>
              </button>
              <button v-if="!skills.length" class="add" @click="openSkills"><PhPlus /> Choose skills</button>
              <button v-for="s in skills" :key="s.id" class="entry" :aria-label="'Remove ' + s.name" @click="toggleSkill(s.id)">
                <img class="sigil" :src="skillIcon(s.id)" alt=""> {{ s.name }} <PhX class="remove" />
              </button>
            </section>
            <section>
              <button class="section-link" :class="{ warning: equipped.length > 3 }" @click="page = 'inventory'">
                Pictos <span>{{ equipped.length }}/3</span>
              </button>
              <button v-if="!equipped.length" class="add" @click="browse"><PhPlus /> Equip Pictos</button>
              <button v-for="item in equipped" :key="item.id" class="entry" @click="inspect(item)">
                <Sigil v-if="item.numeric_id" :id="item.numeric_id" /> {{ item.name }}
                <span v-if="levelOf(item, build.selectedLevels)">Lv. {{ levelOf(item, build.selectedLevels)?.level }}</span>
              </button>
              <div v-if="stats.length" class="stats">
                <span v-for="stat in stats" :key="stat.name">{{ stat.name }} +{{ stat.value }}</span>
              </div>
            </section>
            <section>
              <button class="section-link" @click="page = 'inventory'">Luminas <span><img class="points" src="../assets/art/lumina-points.png" alt=""> {{ cost }} LP</span></button>
              <button v-if="!luminas.length" class="add" @click="browse"><PhPlus /> Add Luminas</button>
              <button v-for="item in luminas" :key="item.id" class="entry" :aria-label="'Remove ' + item.name" @click="toggle(item.id, 'lumina')">
                <Sigil v-if="item.numeric_id" :id="item.numeric_id" /> {{ item.name }} <PhX class="remove" />
              </button>
            </section>
          </div>
        </div>
      </aside>

      <div class="editor">
        <div class="build-nav" role="group" aria-label="Build sections">
          <button :aria-pressed="page === 'skills'" @click="openSkills">Skills</button>
          <button :aria-pressed="page === 'inventory'" @click="page = 'inventory'">Pictos &amp; Lumina</button>
          <button :aria-pressed="page === 'summary'" @click="page = 'summary'">Summary</button>
        </div>
        <p v-if="overLimit" role="status" class="warning limit">In-game limits are 6 skills and 3 Pictos. <button @click="page = 'summary'">Review build</button></p>
        <Inventory ref="inventory" v-show="page === 'inventory'" :equipped="build.pictoSelectedPictos" :luminas="build.luminaSelectedPictos"
          :levels="build.selectedLevels" @inspect="inspect" @toggle="toggle" />
        <SkillSelector v-if="page === 'skills' && character" :key="character.id" :character="character" :selected="skillIds"
          @select="toggleSkill" @done="page = 'inventory'" />
        <SummaryPanel v-if="page === 'summary'" :character="character" :skills="skills" :equipped="equipped"
          :luminas="luminas" :cost="cost" :stats="stats" :levels="build.selectedLevels"
          :title="build.buildTitle || ''" :comment="build.comment || ''"
          @inspect="inspect" @back="page = 'inventory'" @edit="editDetails" @reset="modal = 'reset'" />
      </div>
    </main>
    <DialogBox v-if="modal === 'character'" title="Change character" @close="modal = undefined">
      <p v-if="skills.length">Changing characters clears your skills. Pictos and Luminas stay equipped.</p>
      <div class="roster">
        <button v-for="c in characters" :key="c.id" :aria-pressed="c.id === character?.id" @click="choose(c.id)">
          <img :src="portrait(c.name)" alt="">{{ c.name }}
        </button>
      </div>
      <button v-if="character" @click="choose()">No character</button>
    </DialogBox>
    <DialogBox v-if="modal === 'item' && inspected" :title="inspected.name" @close="modal = undefined">
      <Picto :item="inspected" :levels="build.selectedLevels" :equipped="build.pictoSelectedPictos.includes(inspected.id)"
        :lumina="build.luminaSelectedPictos.includes(inspected.id)" @level="level" @toggle="toggle(inspected.id, $event)" />
    </DialogBox>
    <DialogBox v-if="modal === 'share'" title="Share build" @close="modal = undefined">
      <p>Anyone with this link can see your current loadout and notes.</p>
      <input ref="linkField" aria-label="Build link" readonly :value="link" @click="linkField?.select()">
      <button class="primary" aria-live="polite" @click="copy">{{ copyState }}</button>
      <button @click="modal = undefined; page = 'summary'">Review build</button>
    </DialogBox>
    <DialogBox v-if="modal === 'details'" title="Build details" @close="modal = undefined">
      <form @submit.prevent="saveDetails">
        <label>Build title<input autofocus v-model="draftTitle"></label>
        <label>Comment<textarea rows="5" v-model="draftComment"></textarea></label>
        <button class="primary">Save</button>
      </form>
    </DialogBox>
    <DialogBox v-if="modal === 'reset'" title="Reset build?" @close="modal = undefined">
      <p>This clears your character, skills, Pictos, Luminas, levels and notes.</p>
      <div class="line"><button @click="modal = undefined">Cancel</button><button class="primary" @click="reset">Reset build</button></div>
    </DialogBox>
    <SiteFooter />
  </div>
</template>
