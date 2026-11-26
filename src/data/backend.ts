import type { ProfileId, SettingKey, Snapshot, TableName, Tables } from '../types'
import { localBackend } from './local'
import { supabaseBackend } from './supabase'
import { createOfflineBackend, type SyncStatus } from './offline'

/** O que mandar de notificação pro mozi */
export type NotifyKind = 'read' | 'plan' | 'letter' | 'note'

/**
 * Tudo que o app precisa do "banco". Existem duas implementações:
 * - supabase: sincroniza entre os dois celulares (produção)
 * - local: salva só neste aparelho (modo demo, quando o Supabase não está configurado)
 */
export interface Backend {
  mode: 'local' | 'supabase'
  /** Perfil do usuário atual (null = ainda não escolheu) */
  getMe(): Promise<ProfileId | null>
  claimMe(id: ProfileId): Promise<void>
  /** Perfis que já têm dono (no Supabase cada perfil é de uma conta só) */
  takenProfiles(): Promise<ProfileId[]>
  signOut(): Promise<void>

  load(): Promise<Snapshot>
  insert<T extends TableName>(table: T, row: Tables[T]): Promise<void>
  update<T extends TableName>(table: T, id: string, patch: Partial<Tables[T]>): Promise<void>
  remove(table: TableName, id: string): Promise<void>
  /** Configuração do casal (null apaga) */
  setSetting(key: SettingKey, value: string | null): Promise<void>

  /** 🔔 Avisa o celular do mozi. Não falha a ação se a notificação falhar. */
  notifyPartner(kind: NotifyKind, text: string): Promise<void>
  savePush(profile: ProfileId, sub: PushSubscriptionJSON): Promise<void>
  deletePush(endpoint: string): Promise<void>

  /** Chama onChange quando o outro celular mudar algo. Retorna função pra cancelar. */
  subscribe(onChange: () => void): () => void
}

export type WithSync = Backend & Partial<{ status(): SyncStatus; onStatus(cb: (s: SyncStatus) => void): () => void; flush(): Promise<void> }>

/** Produção: servidor + modo sem internet. Demo: só no aparelho. */
export const backend: WithSync = supabaseBackend ? createOfflineBackend(supabaseBackend) : localBackend
