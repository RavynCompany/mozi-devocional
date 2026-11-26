import { useEffect, type ReactNode } from 'react'
import { useApp } from '../state/AppContext'

/** Janelinha que sobe de baixo */
export function Sheet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const { setHold } = useApp()
  useEffect(() => {
    setHold(true)
    return () => setHold(false)
  }, [setHold])
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog">
        <div className="sheet-grip" />
        {children}
      </div>
    </div>
  )
}
