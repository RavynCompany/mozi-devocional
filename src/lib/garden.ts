import type { Reading } from '../types'
import { dayKey, todayKey } from './dates'

/** Número "aleatório" fixo a partir de um texto (a mesma flor sempre nasce igual) */
export function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return (h >>> 0) / 4294967295
}

export type FlowerKind = 'margarida' | 'tulipa' | 'lavanda' | 'rosa' | 'girassol' | 'campanula'
export const FLOWER_KINDS: FlowerKind[] = ['margarida', 'tulipa', 'lavanda', 'rosa', 'girassol', 'campanula']

export const PETALS = ['#f7b2c4', '#f9c9a7', '#c9b6f2', '#a9cdf0', '#f6d78b', '#f4a3a8', '#e7b3e0', '#fbe0e6']
const LAVENDER = ['#b9a2e8', '#c9b6f2', '#a993dc']

export function kindFor(date: string): FlowerKind {
  return FLOWER_KINDS[Math.floor(hash(`k${date}`) * FLOWER_KINDS.length)]
}
/** Cor da flor (lavanda é sempre lilás 💜) */
export function petalFor(date: string) {
  const list = kindFor(date) === 'lavanda' ? LAVENDER : PETALS
  return list[Math.floor(hash(`c${date}`) * list.length)]
}

/** 🌸 Um dia no jardim: flor (os dois leram) ou brotinho (só um leu) */
export interface Plot {
  date: string
  bloom: boolean
  who: ('anna' | 'vini')[]
  kind: FlowerKind
  color: string
}

export function plots(readings: Reading[]): Plot[] {
  const by = new Map<string, Set<'anna' | 'vini'>>()
  for (const r of readings) {
    const d = dayKey(r.read_at)
    if (!by.has(d)) by.set(d, new Set())
    by.get(d)!.add(r.profile_id)
  }
  return [...by.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, set]) => ({
      date,
      bloom: set.size === 2,
      who: [...set],
      kind: kindFor(date),
      color: petalFor(date),
    }))
}

/** 🌳 A árvore cresce com os dias em que os dois leram juntos */
export const STAGES = [
  { min: 0, name: 'Semente', emoji: '🌰', desc: 'Toda história começa pequenininha.' },
  { min: 1, name: 'Broto', emoji: '🌱', desc: 'A primeira leitura juntos!' },
  { min: 7, name: 'Mudinha', emoji: '🌿', desc: 'Uma semana de Palavra.' },
  { min: 21, name: 'Arvorezinha', emoji: '🪴', desc: 'Raízes começando a firmar.' },
  { min: 50, name: 'Árvore', emoji: '🌳', desc: 'Firme junto aos ribeiros de águas.' },
  { min: 100, name: 'Árvore florida', emoji: '🌸', desc: 'Cem dias juntos!' },
  { min: 200, name: 'Árvore com frutos', emoji: '🍎', desc: '“Dá o seu fruto na estação própria.”' },
  { min: 365, name: 'Árvore frondosa', emoji: '🕊️', desc: 'Um ano inteiro. Até os passarinhos vieram.' },
]

export function stageFor(togetherDays: number) {
  let i = 0
  STAGES.forEach((s, j) => togetherDays >= s.min && (i = j))
  return { index: i, ...STAGES[i], next: STAGES[i + 1] ?? null }
}

/** ☀️ Céu conforme a hora */
export type Sky = 'amanhecer' | 'dia' | 'entardecer' | 'noite'
export function skyNow(d = new Date()): Sky {
  const h = d.getHours()
  if (h >= 5 && h < 8) return 'amanhecer'
  if (h >= 8 && h < 17) return 'dia'
  if (h >= 17 && h < 19) return 'entardecer'
  return 'noite'
}

export const isToday = (date: string) => date === todayKey()
