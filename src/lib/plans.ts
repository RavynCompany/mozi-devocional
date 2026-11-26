import { BOOK, BOOKS, type Passage } from './bible'

/** Como dividir: N capítulos por dia, ou espalhar em N dias */
export type Pace = { perDay: number } | { days: number }

export interface Template {
  id: string
  emoji: string
  name: string
  desc: string
  books: () => string[]
  /** Ritmo fixo (ex.: 1 ano). Sem isso, vocês escolhem quantos capítulos por dia. */
  fixed?: Pace
  /** Junta dois trechos por dia (ex.: AT + NT) */
  mix?: { books: () => string[]; pace: Pace }
}

const ids = (t?: 'AT' | 'NT') => BOOKS.filter((b) => !t || b.testament === t).map((b) => b.id)

export const TEMPLATES: Template[] = [
  { id: 'temas', emoji: '🌈', name: 'Jornada de temas', desc: 'Oração, Sabedoria, Obediência, Fé… cada dia um trecho diferente da Bíblia sobre o tema, com uma pergunta pra conversarem.', books: () => [] },
  { id: 'ano-misto', emoji: '🌿', name: 'Bíblia em 1 ano (AT + NT)', desc: 'Todo dia um pedaço do Antigo e um do Novo Testamento. 365 dias.', books: () => ids('AT'), fixed: { days: 365 }, mix: { books: () => ids('NT'), pace: { days: 365 } } },
  { id: 'ano', emoji: '📖', name: 'Bíblia em 1 ano (em ordem)', desc: 'De Gênesis a Apocalipse, 3–4 capítulos por dia. 365 dias.', books: () => ids(), fixed: { days: 365 } },
  { id: 'nt', emoji: '✝️', name: 'Novo Testamento', desc: 'De Mateus a Apocalipse (260 capítulos).', books: () => ids('NT') },
  { id: 'evangelhos', emoji: '🕊️', name: 'Os 4 Evangelhos', desc: 'A vida de Jesus: Mateus, Marcos, Lucas e João (89 capítulos).', books: () => ['MAT', 'MRK', 'LUK', 'JHN'] },
  { id: 'salmos', emoji: '🎶', name: 'Salmos', desc: '150 salmos pra orar juntos.', books: () => ['PSA'] },
  { id: 'proverbios', emoji: '🦉', name: 'Provérbios em 1 mês', desc: 'Um capítulo por dia, 31 dias de sabedoria.', books: () => ['PRO'], fixed: { perDay: 1 } },
  { id: 'livro', emoji: '🔖', name: 'Um livro por vez', desc: 'Escolham um livro e leiam no ritmo de vocês.', books: () => [] },
]
export const TEMPLATE = Object.fromEntries(TEMPLATES.map((t) => [t.id, t])) as Record<string, Template>

function chapters(books: string[]) {
  return books.flatMap((b) => Array.from({ length: BOOK[b].chapters }, (_, i) => [b, i + 1] as const))
}

/** Junta capítulos seguidos do mesmo livro: [JHN 3, JHN 4] → João 3–4 */
function group(list: (readonly [string, number])[]): Passage[] {
  const out: Passage[] = []
  for (const [b, c] of list) {
    const last = out[out.length - 1]
    if (last && last[0] === b && last[2] === c - 1) last[2] = c
    else out.push([b, c, c])
  }
  return out
}

function split(books: string[], pace: Pace): Passage[][] {
  const all = chapters(books)
  const days = 'days' in pace ? pace.days : Math.ceil(all.length / pace.perDay)
  return Array.from({ length: days }, (_, i) => {
    const a = 'days' in pace ? Math.ceil((i * all.length) / days) : i * pace.perDay
    const b = 'days' in pace ? Math.ceil(((i + 1) * all.length) / days) : Math.min(all.length, a + pace.perDay)
    return group(all.slice(a, b))
  })
}

/** Gera os dias de leitura do plano */
export function buildDays(t: Template, opts: { perDay: number; book?: string }): Passage[][] {
  const books = t.id === 'livro' ? (opts.book ? [opts.book] : []) : t.books()
  const main = split(books, t.fixed ?? { perDay: opts.perDay })
  if (!t.mix) return main
  const extra = split(t.mix.books(), t.mix.pace)
  return main.map((d, i) => [...d, ...(extra[i] ?? [])])
}
