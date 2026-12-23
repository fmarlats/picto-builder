import icons from '../assets/pictos/icons.json'
import charactersList from '../assets/characters.json'
import pictosList from '../assets/pictos_list.json'
import type { Character, PictoItem } from '../types'

export const characters: Character[] = charactersList.map(character => ({
  ...character,
  skills: character.skills.map(skill => ({
    ...skill, effect: skill.effect.replace(/\.(?=[A-Z])/g, '. '),
  })),
}))
export const pictos = pictosList.map(item => ({
  ...item, cost: Number(item.cost), id: `picto-${item.id}`, numeric_id: item.id,
})) as (PictoItem & { id: string })[]
export type Picto = typeof pictos[number]
const byId = new Map(pictos.map(p => [p.id, p]))
export function selectedItems(ids: string[]) {
  return ids.map(id => byId.get(id)).filter(item => item !== undefined)
}

const portraits = import.meta.glob<string>('../assets/*.avif', {
  eager: true, import: 'default',
})
export const portrait = (name: string) => portraits[`../assets/${name.toLowerCase()}.avif`]

const skillFiles = import.meta.glob<string>('../assets/skills/*.webp', { eager: true, import: 'default' })
const pictoFiles = import.meta.glob<string>('../assets/pictos/*.webp', { eager: true, import: 'default' })
const names: Record<number, string> = icons
export const skillIcon = (id: number) => skillFiles[`../assets/skills/${id}.webp`]
export const pictoIcon = (id: number) => pictoFiles[`../assets/pictos/${names[id]}`]

export function levelOf(item: Picto, levels: Record<string, string>) {
  return item.attributes.find(a => a.level === levels[item.id]) ?? item.attributes.at(-1)
}

export function totalStats(equipped: Picto[], levels: Record<string, string>) {
  const totals: Record<string, number> = {}
  for (const item of equipped) {
    for (const [stat, value] of Object.entries(levelOf(item, levels)?.attributes ?? {})) {
      totals[stat] = (totals[stat] ?? 0) + parseFloat(value)
    }
  }
  return Object.entries(totals).map(([name, value]) => ({
    name, value: name === 'Critical Rate' ? value + '%' : value,
  }))
}
