import type { ReactNode } from 'react'
import { back } from '../lib/router'
import { useApp } from '../state/AppContext'

export function TopBar({ title, subtitle, right, backTo }: { title: string; subtitle?: string; right?: ReactNode; backTo?: string }) {
  return (
    <header className="topbar">
      {backTo !== undefined && (
        <button className="icon-btn" onClick={() => back(backTo)} aria-label="Voltar">
          ‹
        </button>
      )}
      <div className="topbar-title">
        {subtitle && <span className="eyebrow">{subtitle}</span>}
        <h1>{title}</h1>
      </div>
      {right}
    </header>
  )
}

export function Progress({ value, color }: { value: number; color?: string }) {
  return (
    <div className="bar">
      <div className="bar-fill" style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, background: color }} />
    </div>
  )
}

/** 📶 Avisa quando está sem internet / sincronizando */
export function SyncBadge() {
  const { sync } = useApp()
  if (!sync) return null
  if (!sync.online) return <div className="sync-badge off">📶 Sem internet — {sync.pending ? `${sync.pending} alteração(ões) esperando` : 'mostrando o que está salvo'}</div>
  if (sync.pending) return <div className="sync-badge">⏳ Sincronizando…</div>
  return null
}
