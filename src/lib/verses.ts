/** ✨ Referências pra inspirar no topo (o texto vocês leem na Bíblia de vocês) */
const REFS: [string, string][] = [
  ['Salmos 119:105', 'Lâmpada para os pés'],
  ['Josué 1:8', 'Meditar de dia e de noite'],
  ['Mateus 4:4', 'Não só de pão'],
  ['Eclesiastes 4:12', 'O cordão de três dobras'],
  ['Salmos 1:2-3', 'Árvore junto às águas'],
  ['Mateus 18:20', 'Onde dois ou três estiverem reunidos'],
  ['2 Timóteo 3:16-17', 'Toda Escritura'],
  ['Hebreus 4:12', 'Viva e eficaz'],
  ['Isaías 40:8', 'A Palavra permanece'],
  ['Lamentações 3:22-23', 'Novas a cada manhã'],
  ['Romanos 10:17', 'A fé vem pelo ouvir'],
  ['Tiago 1:22', 'Praticantes da Palavra'],
  ['Colossenses 3:16', 'Habite ricamente em vós'],
  ['Salmos 34:8', 'Provai e vede'],
]

export function verseOfDay(date = new Date()) {
  const n = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 864e5)
  const [ref, title] = REFS[n % REFS.length]
  return { ref, title }
}
