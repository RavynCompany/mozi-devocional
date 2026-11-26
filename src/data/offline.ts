import type { ProfileId, Snapshot } from '../types'
import type { Backend } from './backend'
import { applyOp, type Op, type QueuedOp } from './ops'

/**
 * 📶 Modo sem internet ("local-first") por cima do servidor:
 * - guarda a última cópia dos dados no celular e usa quando não tem sinal;
 * - toda alteração entra numa fila, aparece na hora e é enviada quando der;
 * - a fila é reenviada sozinha quando a internet volta.
 */

export interface SyncStatus {
  online: boolean
  pending: number
  syncing: boolean
  /** Erro de uma operação que o servidor recusou (não é falta de internet) */
  lastError?: string
}

const CACHE_KEY = 'mozi-devocional:cache'
const QUEUE_KEY = 'mozi-devocional:queue'
export const ME_KEY = 'mozi-devocional:me-cache'
const LOAD_TIMEOUT = 9000

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* sem espaço/sem storage: segue só em memória */
  }
}

/** Falta de internet (ou servidor fora do ar): tenta de novo depois */
export function isNetworkError(e: unknown) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true
  const msg = String((e as Error)?.message ?? e)
  return /fetch|network|load failed|timeout|tempo esgotado|offline|internet|502|503|504|gateway/i.test(msg)
}
/** Já existe no servidor (ex.: reenvio depois de a resposta se perder): conta como sucesso */
const isDuplicate = (e: unknown) => /duplicate key|already exists|23505/i.test(String((e as Error)?.message ?? e))

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<T>((_, fail) => setTimeout(() => fail(new Error('tempo esgotado')), ms))])

export function createOfflineBackend(remote: Backend): Backend & { status(): SyncStatus; onStatus(cb: (s: SyncStatus) => void): () => void; flush(): Promise<void> } {
  let queue: QueuedOp[] = read<QueuedOp[]>(QUEUE_KEY, [])
  let cache: Snapshot | null = read<Snapshot | null>(CACHE_KEY, null)
  let status: SyncStatus = { online: typeof navigator === 'undefined' ? true : navigator.onLine, pending: queue.length, syncing: false }
  const listeners = new Set<(s: SyncStatus) => void>()
  const changeListeners = new Set<() => void>()
  let flushing: Promise<void> | null = null

  const setStatus = (patch: Partial<SyncStatus>) => {
    status = { ...status, ...patch, pending: queue.length }
    listeners.forEach((l) => l(status))
  }
  const saveQueue = () => {
    write(QUEUE_KEY, queue)
    setStatus({})
  }
  const withQueue = (s: Snapshot) => queue.reduce((acc, q) => applyOp(acc, q.op), s)
  const notifyChange = () => changeListeners.forEach((l) => l())

  async function run(op: Op) {
    switch (op.t) {
      case 'insert':
        return remote.insert(op.table, op.row)
      case 'update':
        return remote.update(op.table, op.id, op.patch as never)
      case 'remove':
        return remote.remove(op.table, op.id)
      case 'setSetting':
        return remote.setSetting(op.key, op.value)
      case 'notify':
        return remote.notifyPartner(op.kind, op.text)
    }
  }

  /** Envia a fila, na ordem. Para no primeiro erro de internet e tenta depois. */
  function flush(): Promise<void> {
    if (flushing) return flushing
    if (!queue.length) return Promise.resolve()
    flushing = (async () => {
      setStatus({ syncing: true })
      let sentAny = false
      while (queue.length) {
        const item = queue[0]
        try {
          await withTimeout(run(item.op), 15000)
          setStatus({ online: true })
        } catch (e) {
          if (isNetworkError(e)) {
            setStatus({ online: false })
            break
          }
          if (!isDuplicate(e)) setStatus({ lastError: (e as Error).message })
        }
        queue = queue.filter((q) => q.qid !== item.qid)
        saveQueue()
        sentAny = true
      }
      setStatus({ syncing: false })
      flushing = null
      if (sentAny) notifyChange()
    })()
    return flushing
  }

  function enqueue(op: Op) {
    queue = [...queue, { qid: crypto.randomUUID(), op, at: new Date().toISOString() }]
    saveQueue()
    void flush()
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
      setStatus({ online: true })
      void flush().then(notifyChange)
    })
    window.addEventListener('offline', () => setStatus({ online: false }))
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && void flush())
    setInterval(() => queue.length && void flush(), 20000)
  }

  return {
    mode: remote.mode,
    status: () => status,
    onStatus(cb) {
      listeners.add(cb)
      cb(status)
      return () => listeners.delete(cb)
    },
    flush,

    async getMe() {
      try {
        const me = await withTimeout(remote.getMe(), LOAD_TIMEOUT)
        if (me) write(ME_KEY, me)
        return me
      } catch (e) {
        const cached = read<ProfileId | null>(ME_KEY, null)
        if (cached) return cached
        throw e
      }
    },
    claimMe: (id) => remote.claimMe(id).then(() => write(ME_KEY, id)),
    takenProfiles: () => remote.takenProfiles(),
    async signOut() {
      localStorage.removeItem(ME_KEY)
      localStorage.removeItem(CACHE_KEY)
      localStorage.removeItem(QUEUE_KEY)
      queue = []
      cache = null
      setStatus({})
      await remote.signOut()
    },

    async load() {
      if (queue.length && status.online) await flush().catch(() => {})
      try {
        const fresh = await withTimeout(remote.load(), LOAD_TIMEOUT)
        cache = fresh
        write(CACHE_KEY, fresh)
        setStatus({ online: true })
        return withQueue(fresh)
      } catch (e) {
        if (!cache) throw e
        setStatus({ online: false })
        return withQueue(cache)
      }
    },

    insert: async (table, row) => enqueue({ t: 'insert', table, row }),
    update: async (table, id, patch) => enqueue({ t: 'update', table, id, patch: patch as Record<string, unknown> }),
    remove: async (table, id) => enqueue({ t: 'remove', table, id }),
    setSetting: async (key, value) => enqueue({ t: 'setSetting', key, value }),
    notifyPartner: async (kind, text) => enqueue({ t: 'notify', kind, text }),

    // Notificações precisam de internet
    savePush: (profile, sub) => remote.savePush(profile, sub),
    deletePush: (endpoint) => remote.deletePush(endpoint),

    subscribe(onChange) {
      changeListeners.add(onChange)
      const off = remote.subscribe(onChange)
      return () => {
        changeListeners.delete(onChange)
        off()
      }
    },
  }
}
