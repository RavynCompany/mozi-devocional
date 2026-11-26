import type { SettingKey, Snapshot, TableName, Tables } from '../types'
import type { NotifyKind } from './backend'

/** Uma alteração que pode ficar na fila enquanto não tem internet */
export type Op =
  | { t: 'insert'; table: TableName; row: Tables[TableName] }
  | { t: 'update'; table: TableName; id: string; patch: Record<string, unknown> }
  | { t: 'remove'; table: TableName; id: string }
  | { t: 'setSetting'; key: SettingKey; value: string | null }
  | { t: 'notify'; kind: NotifyKind; text: string }

export interface QueuedOp {
  qid: string
  op: Op
  at: string
}

/** Aplica a alteração na cópia local (pra aparecer na hora) */
export function applyOp(s: Snapshot, op: Op): Snapshot {
  switch (op.t) {
    case 'insert': {
      const list = s[op.table] as { id: string }[]
      if (list.some((r) => r.id === op.row.id)) return s
      return { ...s, [op.table]: [...list, op.row] }
    }
    case 'update':
      return { ...s, [op.table]: (s[op.table] as { id: string }[]).map((r) => (r.id === op.id ? { ...r, ...op.patch } : r)) }
    case 'remove':
      return { ...s, [op.table]: (s[op.table] as { id: string }[]).filter((r) => r.id !== op.id) }
    case 'setSetting': {
      const settings = { ...s.settings }
      if (op.value) settings[op.key] = op.value
      else delete settings[op.key]
      return { ...s, settings }
    }
    case 'notify':
      return s
  }
}
