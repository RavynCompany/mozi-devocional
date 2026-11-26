import { useEffect, useState } from 'react'

export type Route =
  | { name: 'home' }
  | { name: 'plan' }
  | { name: 'new-plan' }
  | { name: 'day'; index: number }
  | { name: 'goals' }
  | { name: 'letters' }
  | { name: 'settings' }

function parse(hash: string): Route {
  const [, a, b] = hash.replace(/^#/, '').split('?')[0].split('/')
  if (a === 'plano' && b === 'novo') return { name: 'new-plan' }
  if (a === 'plano') return { name: 'plan' }
  if (a === 'dia' && b && /^\d+$/.test(b)) return { name: 'day', index: Number(b) }
  if (a === 'estacoes' || a === 'metas') return { name: 'goals' }
  if (a === 'cartinhas') return { name: 'letters' }
  if (a === 'ajustes') return { name: 'settings' }
  return { name: 'home' }
}

export function useRoute() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const f = () => {
      setHash(location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return parse(hash)
}

export const go = (path: string) => {
  location.hash = path
}

export const back = (fallback = '/') => {
  if (history.length > 1) history.back()
  else go(fallback)
}
