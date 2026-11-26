import { backend } from '../data/backend'
import { supabase } from '../data/supabase'
import type { ProfileId } from '../types'

const VAPID = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined

export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!VAPID

/** No iPhone, notificação só funciona com o app adicionado à Tela de Início */
export const isStandalone = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

export const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent)

function keyToBytes(base64: string) {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4)
  const raw = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

export async function currentSubscription() {
  if (!pushSupported()) return null
  const reg = await navigator.serviceWorker.ready
  return reg.pushManager.getSubscription()
}

export async function enablePush(me: ProfileId) {
  const perm = await Notification.requestPermission()
  if (perm !== 'granted') throw new Error('Permissão de notificação negada. Libera em Ajustes → Notificações.')
  const reg = await navigator.serviceWorker.ready
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(VAPID!) }))
  await backend.savePush(me, sub.toJSON())
}

export async function disablePush() {
  const sub = await currentSubscription()
  if (!sub) return
  await backend.deletePush(sub.endpoint)
  await sub.unsubscribe()
}

/** Manda uma notificação de teste pros aparelhos de quem está logado */
export async function sendTestPush() {
  if (!supabase) throw new Error('Notificações só funcionam no app publicado')
  const { data, error } = await supabase.functions.invoke('notify', { body: { action: 'test' } })
  if (error) throw new Error(error.message)
  return data as { sent: number }
}
