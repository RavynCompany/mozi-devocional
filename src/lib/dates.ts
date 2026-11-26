/** Datas no fuso do aparelho, no formato AAAA-MM-DD */
export const dayKey = (iso: string | Date) => new Date(iso).toLocaleDateString('sv')

export const todayKey = () => dayKey(new Date())

/** Segunda-feira da semana da data (AAAA-MM-DD) */
export function weekKey(iso: string | Date) {
  const d = new Date(iso)
  d.setHours(12, 0, 0, 0)
  const dow = (d.getDay() + 6) % 7 // segunda = 0
  d.setDate(d.getDate() - dow)
  return dayKey(d)
}

export function addDays(key: string, n: number) {
  const d = new Date(`${key}T12:00:00`)
  d.setDate(d.getDate() + n)
  return dayKey(d)
}

export const monthKey = (iso: string | Date) => dayKey(iso).slice(0, 7)

export const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

export function monthLabel(key: string) {
  const [y, m] = key.split('-').map(Number)
  return `${MONTHS[m - 1]} de ${y}`
}

/** Só a primeira letra maiúscula: "Novembro de 2026" */
export const capFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function fmtDate(key: string) {
  return new Date(`${key}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}
