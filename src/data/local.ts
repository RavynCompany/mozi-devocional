import type { ProfileId, Snapshot } from '../types'
import type { Backend } from './backend'
import { applyOp, type Op } from './ops'

/** 🧪 Modo demo: tudo fica só neste aparelho */
const KEY = 'mozi-devocional:demo'
const ME = 'mozi-devocional:demo-me'
const empty: Snapshot = { plans: [], readings: [], letters: [], settings: {} }

const read = (): Snapshot => {
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? 'null') }
  } catch {
    return empty
  }
}
const listeners = new Set<() => void>()
function apply(op: Op) {
  try {
    localStorage.setItem(KEY, JSON.stringify(applyOp(read(), op)))
  } catch {
    /* sem storage */
  }
  listeners.forEach((l) => l())
}

export const localBackend: Backend = {
  mode: 'local',
  getMe: async () => (localStorage.getItem(ME) as ProfileId | null) ?? null,
  claimMe: async (id) => localStorage.setItem(ME, id),
  takenProfiles: async () => [],
  signOut: async () => localStorage.removeItem(ME),
  load: async () => read(),
  insert: async (table, row) => apply({ t: 'insert', table, row }),
  update: async (table, id, patch) => apply({ t: 'update', table, id, patch: patch as Record<string, unknown> }),
  remove: async (table, id) => apply({ t: 'remove', table, id }),
  setSetting: async (key, value) => apply({ t: 'setSetting', key, value }),
  notifyPartner: async () => {},
  savePush: async () => {},
  deletePush: async () => {},
  subscribe(onChange) {
    listeners.add(onChange)
    return () => listeners.delete(onChange)
  },
}
