import type { Passage } from './lib/bible'
import type { DayTheme } from './lib/themes'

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
  /** Planos temáticos: tema, título e pergunta de cada dia */
  themes?: DayTheme[] | null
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
  /** 🌱 "O que ficou no coração" (opcional) */
  note?: string | null
}

/** 💌 Cartinha selada: só abre quando os dois completarem X dias lendo juntos */
export interface Letter {
  id: string
  from_profile: ProfileId
  to_profile: ProfileId
  text: string
  unlock_days: number
  opened_at: string | null
  created_at: string
}

/** Configurações do casal (chave → valor) */
export type SettingKey = 'lembrete_hora'
export type Settings = Partial<Record<SettingKey, string>>

export interface Snapshot {
  plans: Plan[]
  readings: Reading[]
  letters: Letter[]
  settings: Settings
}

export interface Tables {
  plans: Plan
  readings: Reading
  letters: Letter
}
export type TableName = keyof Tables
