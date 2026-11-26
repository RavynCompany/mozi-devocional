/** 📖 Os 66 livros da Bíblia (cânon protestante), com nº de capítulos */
export interface Book {
  id: string
  name: string
  chapters: number
  testament: 'AT' | 'NT'
}

const AT: [string, string, number][] = [
  ['GEN', 'Gênesis', 50], ['EXO', 'Êxodo', 40], ['LEV', 'Levítico', 27], ['NUM', 'Números', 36], ['DEU', 'Deuteronômio', 34],
  ['JOS', 'Josué', 24], ['JDG', 'Juízes', 21], ['RUT', 'Rute', 4], ['1SA', '1 Samuel', 31], ['2SA', '2 Samuel', 24],
  ['1KI', '1 Reis', 22], ['2KI', '2 Reis', 25], ['1CH', '1 Crônicas', 29], ['2CH', '2 Crônicas', 36], ['EZR', 'Esdras', 10],
  ['NEH', 'Neemias', 13], ['EST', 'Ester', 10], ['JOB', 'Jó', 42], ['PSA', 'Salmos', 150], ['PRO', 'Provérbios', 31],
  ['ECC', 'Eclesiastes', 12], ['SNG', 'Cantares', 8], ['ISA', 'Isaías', 66], ['JER', 'Jeremias', 52], ['LAM', 'Lamentações', 5],
  ['EZK', 'Ezequiel', 48], ['DAN', 'Daniel', 12], ['HOS', 'Oseias', 14], ['JOL', 'Joel', 3], ['AMO', 'Amós', 9],
  ['OBA', 'Obadias', 1], ['JON', 'Jonas', 4], ['MIC', 'Miqueias', 7], ['NAM', 'Naum', 3], ['HAB', 'Habacuque', 3],
  ['ZEP', 'Sofonias', 3], ['HAG', 'Ageu', 2], ['ZEC', 'Zacarias', 14], ['MAL', 'Malaquias', 4],
]
const NT: [string, string, number][] = [
  ['MAT', 'Mateus', 28], ['MRK', 'Marcos', 16], ['LUK', 'Lucas', 24], ['JHN', 'João', 21], ['ACT', 'Atos', 28],
  ['ROM', 'Romanos', 16], ['1CO', '1 Coríntios', 16], ['2CO', '2 Coríntios', 13], ['GAL', 'Gálatas', 6], ['EPH', 'Efésios', 6],
  ['PHP', 'Filipenses', 4], ['COL', 'Colossenses', 4], ['1TH', '1 Tessalonicenses', 5], ['2TH', '2 Tessalonicenses', 3], ['1TI', '1 Timóteo', 6],
  ['2TI', '2 Timóteo', 4], ['TIT', 'Tito', 3], ['PHM', 'Filemom', 1], ['HEB', 'Hebreus', 13], ['JAS', 'Tiago', 5],
  ['1PE', '1 Pedro', 5], ['2PE', '2 Pedro', 3], ['1JN', '1 João', 5], ['2JN', '2 João', 1], ['3JN', '3 João', 1],
  ['JUD', 'Judas', 1], ['REV', 'Apocalipse', 22],
]

export const BOOKS: Book[] = [
  ...AT.map(([id, name, chapters]) => ({ id, name, chapters, testament: 'AT' as const })),
  ...NT.map(([id, name, chapters]) => ({ id, name, chapters, testament: 'NT' as const })),
]
export const BOOK = Object.fromEntries(BOOKS.map((b) => [b.id, b])) as Record<string, Book>

/** Um trecho: livro + capítulos de/até (ex.: João 3–4), ou versículos (ex.: Tiago 1:2–8) */
export type Passage = [book: string, from: number, to: number, v1?: number, v2?: number]

export function fmtPassage([book, from, to, v1, v2]: Passage) {
  const name = BOOK[book]?.name ?? book
  if (v1 !== undefined) return `${name} ${from}:${v1}${v2 && v2 !== v1 ? `–${v2}` : ''}`
  if (BOOK[book]?.chapters === 1) return name
  return from === to ? `${name} ${from}` : `${name} ${from}–${to}`
}

export const fmtReading = (day: Passage[]) => day.map(fmtPassage).join(' · ')

export const chapterCount = (day: Passage[]) => day.reduce((n, [, a, b]) => n + b - a + 1, 0)

/** "2 capítulos" ou "1 trecho" (leituras temáticas) */
export function sizeLabel(day: Passage[]) {
  if (day.some((p) => p[3] !== undefined)) return day.length > 1 ? `${day.length} trechos` : '1 trecho'
  const n = chapterCount(day)
  return `${n} capítulo${n > 1 ? 's' : ''}`
}
