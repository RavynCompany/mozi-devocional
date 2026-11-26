import { createClient } from '@supabase/supabase-js'
import type { ProfileId } from '../types'
import type { Backend } from './backend'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabase = url && key ? createClient(url, key) : null

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data as T
}

/** Id do usuário logado, lido do aparelho (funciona sem internet) */
async function userId() {
  const { data } = await supabase!.auth.getSession()
  return data.session?.user.id ?? null
}

export const supabaseBackend: Backend | null = supabase && {
  mode: 'supabase',
  async getMe() {
    const uid = await userId()
    if (!uid) return null
    const rows = check(await supabase.from('profile_users').select('profile_id').eq('user_id', uid))
    return (rows[0]?.profile_id as ProfileId) ?? null
  },
  async claimMe(id) {
    check(await supabase.from('profile_users').insert({ profile_id: id }))
  },
  async takenProfiles() {
    const rows = check(await supabase.from('profile_users').select('profile_id'))
    return rows.map((r) => r.profile_id as ProfileId)
  },
  async signOut() {
    await supabase.auth.signOut()
  },
  async load() {
    const [plans, readings, letters, settings] = await Promise.all([
      supabase.from('plans').select('*').order('created_at'),
      supabase.from('readings').select('*').order('read_at'),
      supabase.from('letters').select('*').order('created_at'),
      supabase.from('couple_settings').select('key, value'),
    ])
    return {
      plans: check(plans),
      readings: check(readings),
      letters: check(letters),
      settings: Object.fromEntries(check(settings).filter((r: { value: string | null }) => r.value).map((r: { key: string; value: string }) => [r.key, r.value])),
    }
  },
  async insert(table, row) {
    check(await supabase.from(table).insert(row))
  },
  async update(table, id, patch) {
    check(await supabase.from(table).update(patch as never).eq('id', id))
  },
  async remove(table, id) {
    check(await supabase.from(table).delete().eq('id', id))
  },
  async setSetting(key, value) {
    if (value) check(await supabase.from('couple_settings').upsert({ key, value, updated_at: new Date().toISOString() }))
    else check(await supabase.from('couple_settings').delete().eq('key', key))
  },
  async notifyPartner(kind, text) {
    // Se a notificação falhar, a leitura continua salva
    await supabase.functions.invoke('notify', { body: { action: kind, text } }).catch(() => {})
  },
  async savePush(profile, sub) {
    check(await supabase.from('push_subscriptions').upsert({ endpoint: sub.endpoint, profile_id: profile, subscription: sub }))
  },
  async deletePush(endpoint) {
    check(await supabase.from('push_subscriptions').delete().eq('endpoint', endpoint))
  },
  subscribe(onChange) {
    const ch = supabase
      .channel('devocional-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'plans' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'readings' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'letters' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'couple_settings' }, onChange)
      .subscribe()
    // Ao voltar pro app (iPhone suspende a aba), recarrega pra garantir.
    const vis = () => document.visibilityState === 'visible' && onChange()
    document.addEventListener('visibilitychange', vis)
    return () => {
      supabase.removeChannel(ch)
      document.removeEventListener('visibilitychange', vis)
    }
  },
}
