import type { Passage } from './lib/bible'

export type ProfileId = 'anna' | 'vini'

export interface Profile {
  id: ProfileId
  name: string
  nickname: string
  color: string
}

export interface Plan {
  id: string
  name: string
  template: string
  /** Leituras de cada dia do plano */
  days: Passage[][]
  started_on: string
  finished_at: string | null
  /** Plano em andamento (só um por vez) */
  active: boolean
  created_by: ProfileId
  created_at: string
}

export interface Reading {
  id: string
  plan_id: string
  day_index: number
  profile_id: ProfileId
  /** Quem marcou (às vezes um marca pelo outro) */
  marked_by: ProfileId
  read_at: string
}

/** Configurações do casal (chave → valor) */
export type SettingKey = 'lembrete_hora'
export type Settings = Partial<Record<SettingKey, string>>

export interface Snapshot {
  plans: Plan[]
  readings: Reading[]
  settings: Settings
}

export interface Tables {
  plans: Plan
  readings: Reading
}
export type TableName = keyof Tables
