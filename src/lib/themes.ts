import type { Passage } from './bible'

/** Um dia de leitura temática: título, trechos e uma pergunta pros dois conversarem */
export interface ThemeDay {
  title: string
  read: Passage[]
  ask: string
}

export interface Theme {
  id: string
  name: string
  emoji: string
  color: string
  /** Frase curtinha do tema */
  motto: string
  days: ThemeDay[]
}

/** Atalhos: capítulo inteiro, faixa de capítulos ou versículos */
const ch = (b: string, c: number, c2 = c): Passage => [b, c, c2]
const vs = (b: string, c: number, v1: number, v2: number): Passage => [b, c, c, v1, v2]
const d = (title: string, read: Passage | Passage[], ask: string): ThemeDay => ({ title, read: Array.isArray(read[0]) ? (read as Passage[]) : [read as Passage], ask })

export const THEMES: Theme[] = [
  {
    id: 'oracao', name: 'Oração', emoji: '🙏', color: '#c9b6f2', motto: 'Conversar com o Pai',
    days: [
      d('O Pai Nosso', vs('MAT', 6, 5, 15), 'Qual parte do Pai Nosso é mais difícil de orar de verdade?'),
      d('Peça, busque, bata', vs('LUK', 11, 1, 13), 'O que vocês têm deixado de pedir a Deus?'),
      d('Ana derrama a alma', vs('1SA', 1, 9, 20), 'Já oraram por algo com o coração tão aberto quanto Ana?'),
      d('Não andem ansiosos', vs('PHP', 4, 4, 9), 'Que preocupação vocês podem entregar em oração hoje?'),
      d('Daniel, três vezes ao dia', ch('DAN', 6), 'Qual pode ser o "horário de oração" de vocês dois?'),
      d('A oração do justo', vs('JAS', 5, 13, 18), 'Por quem vocês querem orar juntos esta semana?'),
      d('Jesus ora por nós', ch('JHN', 17), 'Como é saber que Jesus orou por vocês?'),
    ],
  },
  {
    id: 'sabedoria', name: 'Sabedoria', emoji: '🦉', color: '#f6d78b', motto: 'O temor do Senhor',
    days: [
      d('Salomão pede sabedoria', vs('1KI', 3, 5, 14), 'Se Deus perguntasse "o que queres?", o que vocês pediriam?'),
      d('Busque como tesouro', ch('PRO', 2), 'Onde vocês têm buscado conselho ultimamente?'),
      d('De todo o coração', vs('PRO', 3, 1, 12), 'Em que área é mais difícil não se apoiar no próprio entendimento?'),
      d('Peça com fé', vs('JAS', 1, 2, 8), 'Que decisão vocês precisam de sabedoria pra tomar?'),
      d('A sabedoria do alto', vs('JAS', 3, 13, 18), 'Qual característica da sabedoria do alto falta mais em vocês?'),
      d('A casa na rocha', vs('MAT', 7, 24, 29), 'Sobre o que a casa de vocês está sendo construída?'),
      d('Contar os nossos dias', ch('PSA', 90), 'Como seria usar melhor o tempo que Deus deu a vocês?'),
    ],
  },
  {
    id: 'obediencia', name: 'Obediência', emoji: '👣', color: '#b8e0c8', motto: 'Seguir mesmo sem ver',
    days: [
      d('Abraão sai sem saber pra onde', vs('GEN', 12, 1, 9), 'O que Deus pode estar pedindo pra vocês deixarem?'),
      d('Deus proverá', vs('GEN', 22, 1, 18), 'Existe algo que vocês seguram forte demais?'),
      d('Obedecer é melhor', vs('1SA', 15, 10, 23), 'Já obedeceram "pela metade", como Saul?'),
      d('Jonas foge… e volta', ch('JON', 1, 3), 'Pra onde vocês fogem quando Deus pede algo difícil?'),
      d('Se me amais', vs('JHN', 14, 15, 24), 'Como a obediência mostra amor, e não medo?'),
      d('Praticantes da Palavra', vs('JAS', 1, 19, 27), 'O que vocês leram nesta semana e já colocaram em prática?'),
      d('Obediente até a morte', vs('PHP', 2, 1, 11), 'Onde vocês podem ter o mesmo sentimento de Cristo hoje?'),
    ],
  },
  {
    id: 'fe', name: 'Fé', emoji: '🌾', color: '#f9c9a7', motto: 'A certeza do que se espera',
    days: [
      d('Pela fé', vs('HEB', 11, 1, 16), 'Qual herói da fé mais inspira vocês?'),
      d('Abraão creu', vs('ROM', 4, 16, 25), 'Que promessa de Deus vocês ainda estão esperando?'),
      d('Pedro sobre as águas', vs('MAT', 14, 22, 33), 'O que faz vocês tirarem os olhos de Jesus?'),
      d('Quem tocou no meu manto?', vs('MRK', 5, 21, 43), 'Já tiveram uma fé "teimosa" como a dessa mulher?'),
      d('Ajuda a minha incredulidade', vs('MRK', 9, 14, 29), 'Em que área vocês creem, mas ainda duvidam um pouco?'),
      d('A fornalha ardente', ch('DAN', 3), '"Ainda que não…": vocês confiariam em Deus mesmo assim?'),
      d('Justificados pela fé', vs('ROM', 5, 1, 11), 'O que muda saber que vocês têm paz com Deus?'),
    ],
  },
  {
    id: 'amor', name: 'Amor', emoji: '💗', color: '#f7b2c4', motto: 'Porque Ele nos amou primeiro',
    days: [
      d('O amor é paciente', ch('1CO', 13), 'Qual dessas características vocês querem cultivar um no outro?'),
      d('Deus é amor', vs('1JN', 4, 7, 21), 'Como o amor de Deus muda o jeito de vocês se amarem?'),
      d('Tanto amou', vs('JHN', 3, 1, 21), 'Se vocês fossem contar João 3:16 pra alguém, pra quem seria?'),
      d('O maior mandamento', vs('MRK', 12, 28, 34), 'Como amar a Deus de todo o coração na rotina de vocês?'),
      d('Onde fores, irei', ch('RUT', 1), 'O que a lealdade de Rute ensina sobre compromisso?'),
      d('Permaneçam no meu amor', vs('JHN', 15, 9, 17), 'O que significa "permanecer" no amor de Jesus?'),
      d('Nada nos separa', vs('ROM', 8, 31, 39), 'Que medo esse texto tira do coração de vocês?'),
    ],
  },
  {
    id: 'perdao', name: 'Perdão', emoji: '🕊️', color: '#a9cdf0', motto: 'Perdoados pra perdoar',
    days: [
      d('José perdoa os irmãos', vs('GEN', 45, 1, 15), 'Como José conseguiu ver a mão de Deus na dor?'),
      d('Setenta vezes sete', vs('MAT', 18, 21, 35), 'Tem alguém que vocês ainda precisam perdoar?'),
      d('O filho pródigo', vs('LUK', 15, 11, 32), 'Vocês se parecem mais com o filho mais novo ou com o mais velho?'),
      d('Cria em mim um coração puro', ch('PSA', 51), 'O que vocês querem pedir perdão a Deus hoje?'),
      d('Perdoem como Cristo perdoou', vs('EPH', 4, 25, 32), 'Que mágoa pequena entre vocês dois precisa ir embora?'),
      d('Pai, perdoa-lhes', vs('LUK', 23, 32, 43), 'Como Jesus conseguiu perdoar na cruz?'),
      d('Se confessarmos', ch('1JN', 1), 'Por que confessar traz luz e comunhão?'),
    ],
  },
  {
    id: 'gratidao', name: 'Gratidão', emoji: '🌻', color: '#f6d78b', motto: 'Em tudo, dai graças',
    days: [
      d('Bendize, ó minha alma', ch('PSA', 103), 'Listem juntos 3 benefícios de Deus pra vocês.'),
      d('Os dez leprosos', vs('LUK', 17, 11, 19), 'Que bênção vocês receberam e esqueceram de agradecer?'),
      d('Entrai com ações de graças', ch('PSA', 100), 'Como agradecer mais quando vão à igreja?'),
      d('Em tudo dai graças', vs('1TH', 5, 12, 24), 'É possível agradecer até nos dias ruins?'),
      d('Aprendi a contentar-me', vs('PHP', 4, 10, 20), 'O que deixa vocês descontentes, e por quê?'),
      d('Ainda que a figueira não floresça', vs('HAB', 3, 17, 19), 'Do que vocês se alegram em Deus, mesmo sem ter tudo?'),
      d('Sejam agradecidos', vs('COL', 3, 12, 17), 'Como a gratidão muda o clima de uma casa?'),
    ],
  },
  {
    id: 'esperanca', name: 'Esperança', emoji: '⭐', color: '#c9b6f2', motto: 'Os que esperam no Senhor',
    days: [
      d('Asas como águias', vs('ISA', 40, 25, 31), 'Em que área vocês estão cansados?'),
      d('Novas cada manhã', vs('LAM', 3, 19, 33), 'O que significa a misericórdia de Deus ser nova hoje?'),
      d('Planos de paz', vs('JER', 29, 10, 14), 'Que sonho de vocês dois vocês colocam nas mãos de Deus?'),
      d('Por que estás abatida, ó minha alma?', ch('PSA', 42), 'O que fazer quando a alma está triste?'),
      d('Viva esperança', vs('1PE', 1, 3, 9), 'Como a ressurreição muda o jeito de olhar o futuro?'),
      d('Tudo coopera para o bem', vs('ROM', 8, 18, 30), 'Que situação difícil Deus já transformou em bem pra vocês?'),
      d('Tudo novo', vs('REV', 21, 1, 7), 'O que vocês mais esperam encontrar na eternidade?'),
    ],
  },
  {
    id: 'confianca', name: 'Confiança', emoji: '🐑', color: '#b8e0c8', motto: 'O Senhor é o meu pastor',
    days: [
      d('O Senhor é o meu pastor', ch('PSA', 23), 'Qual versículo do Salmo 23 vocês mais precisam hoje?'),
      d('O bom pastor', vs('JHN', 10, 1, 18), 'Como reconhecer a voz do pastor no meio de tanto barulho?'),
      d('No esconderijo do Altíssimo', ch('PSA', 91), 'De que vocês têm medo? Entreguem juntos.'),
      d('Não temas, eu te chamei pelo nome', vs('ISA', 43, 1, 7), 'Como é ser chamado pelo nome por Deus?'),
      d('Seja forte e corajoso', vs('JOS', 1, 1, 9), 'Que passo de coragem vocês precisam dar?'),
      d('Elias e o cicio tranquilo', vs('1KI', 19, 1, 18), 'Deus fala com vocês mais no barulho ou no silêncio?'),
      d('Não se preocupem com o amanhã', vs('MAT', 6, 25, 34), 'O que seria buscar primeiro o Reino esta semana?'),
    ],
  },
  {
    id: 'humildade', name: 'Humildade', emoji: '🤲', color: '#f9c9a7', motto: 'O maior é o que serve',
    days: [
      d('Jesus lava os pés', vs('JHN', 13, 1, 17), 'Como vocês podem "lavar os pés" um do outro?'),
      d('Vim para servir', vs('MRK', 10, 35, 45), 'Onde vocês podem servir na igreja?'),
      d('Deus resiste aos soberbos', vs('JAS', 4, 1, 10), 'De onde vêm as brigas, segundo Tiago?'),
      d('Humilhai-vos', vs('1PE', 5, 1, 11), 'Que ansiedade vocês podem lançar sobre Ele?'),
      d('O fariseu e o publicano', vs('LUK', 18, 9, 14), 'Em que momentos vocês se comparam com os outros?'),
      d('O que o Senhor pede', vs('MIC', 6, 6, 8), 'Justiça, misericórdia e humildade: qual é mais difícil?'),
      d('O bom samaritano', vs('LUK', 10, 25, 37), 'Quem é o "próximo" que vocês têm ignorado?'),
    ],
  },
  {
    id: 'casamento', name: 'Nós dois', emoji: '💍', color: '#f7b2c4', motto: 'O cordão de três dobras',
    days: [
      d('Não é bom estar só', vs('GEN', 2, 18, 25), 'O que Deus quis ao criar alguém "auxiliadora idônea"?'),
      d('Melhor são dois do que um', vs('ECC', 4, 9, 12), 'Quem é o "terceiro fio" do cordão de vocês?'),
      d('Como Cristo amou a igreja', vs('EPH', 5, 21, 33), 'Como cada um pode amar o outro do jeito de Cristo?'),
      d('A mulher virtuosa', vs('PRO', 31, 10, 31), 'Que qualidade da mulher virtuosa você vê no seu amor?'),
      d('Vivam em harmonia', vs('1PE', 3, 1, 12), 'O que ajuda vocês a viverem em paz quando discordam?'),
      d('Eu e a minha casa', vs('JOS', 24, 14, 24), 'Como vocês querem que seja o lar de vocês?'),
      d('Se o Senhor não edificar a casa', ch('PSA', 127, 128), 'Que sonho de família vocês entregam a Deus?'),
    ],
  },
  {
    id: 'espirito', name: 'Espírito Santo', emoji: '🔥', color: '#f4a3a8', motto: 'O Consolador',
    days: [
      d('Ele vos guiará', vs('JHN', 16, 5, 15), 'Como o Espírito Santo tem guiado vocês?'),
      d('Pentecostes', vs('ACT', 2, 1, 21), 'O que mudou nos discípulos depois de Pentecostes?'),
      d('Derramarei o meu Espírito', vs('JOL', 2, 28, 32), 'O que essa promessa diz sobre o coração de Deus?'),
      d('O fruto do Espírito', vs('GAL', 5, 16, 26), 'Qual fruto vocês querem ver crescer em vocês?'),
      d('O Espírito intercede', vs('ROM', 8, 1, 17), 'O que significa ser chamado de filho de Deus?'),
      d('Ossos secos', vs('EZK', 37, 1, 14), 'Que área "seca" vocês precisam que Deus reviva?'),
      d('Dons para servir', vs('1CO', 12, 4, 27), 'Que dom vocês veem um no outro?'),
    ],
  },
  {
    id: 'graca', name: 'Graça', emoji: '✝️', color: '#e7b3e0', motto: 'Pela graça sois salvos',
    days: [
      d('Pela graça', vs('EPH', 2, 1, 10), 'Por que é tão difícil aceitar algo de graça?'),
      d('Ele foi ferido por nós', ch('ISA', 53), 'Qual versículo de Isaías 53 mais toca vocês?'),
      d('Zaqueu', vs('LUK', 19, 1, 10), 'O que mudou em Zaqueu quando Jesus entrou em sua casa?'),
      d('Justiça pela fé', vs('ROM', 3, 21, 26), 'O que é ser "justificado gratuitamente"?'),
      d('A mulher samaritana', vs('JHN', 4, 1, 26), 'Que "sede" só Jesus consegue matar?'),
      d('Nova criatura', vs('2CO', 5, 14, 21), 'O que de "velho" já passou na vida de vocês?'),
      d('Ele ressuscitou!', vs('LUK', 24, 1, 12), 'Como seria viver cada dia lembrando da ressurreição?'),
    ],
  },
  {
    id: 'palavra', name: 'A Palavra', emoji: '📜', color: '#a9cdf0', motto: 'Lâmpada para os meus pés',
    days: [
      d('Bem-aventurado o homem', ch('PSA', 1), 'Com que tipo de "árvore" vocês querem se parecer?'),
      d('Lâmpada para os meus pés', vs('PSA', 119, 97, 112), 'Que caminho a Palavra tem iluminado pra vocês?'),
      d('No princípio era o Verbo', vs('JHN', 1, 1, 18), 'O que significa Jesus ser "a Palavra"?'),
      d('O semeador', vs('MAT', 13, 1, 23), 'Que tipo de solo o coração de vocês tem sido?'),
      d('Esdras lê a Lei', vs('NEH', 8, 1, 12), 'Por que o povo chorou e depois festejou?'),
      d('Toda Escritura', vs('2TI', 3, 10, 17), 'Como a Bíblia tem "ensinado e corrigido" vocês?'),
      d('Viva e eficaz', vs('HEB', 4, 12, 16), 'Que versículo já "cortou fundo" no coração de vocês?'),
    ],
  },
  {
    id: 'perseveranca', name: 'Perseverança', emoji: '🏃', color: '#b8e0c8', motto: 'Corramos com paciência',
    days: [
      d('A carreira proposta', vs('HEB', 12, 1, 13), 'Que "peso" vocês precisam largar pra correr melhor?'),
      d('José: o Senhor era com ele', ch('GEN', 39), 'Como permanecer fiel quando ninguém está olhando?'),
      d('Jó: bendito seja o nome do Senhor', ch('JOB', 1), 'Dá pra adorar a Deus mesmo perdendo?'),
      d('Prossigo para o alvo', vs('PHP', 3, 7, 14), 'Que coisa do passado vocês precisam esquecer?'),
      d('Não nos cansemos de fazer o bem', vs('GAL', 6, 1, 10), 'Em que bem vocês estão quase desistindo?'),
      d('A minha graça te basta', vs('2CO', 12, 7, 10), 'Que fraqueza vocês podem entregar como lugar da graça?'),
      d('Combati o bom combate', vs('2TI', 4, 1, 8), 'Como vocês querem terminar a carreira, juntos?'),
    ],
  },
]

export const THEME = Object.fromEntries(THEMES.map((t) => [t.id, t])) as Record<string, Theme>

/** O que fica guardado no plano pra cada dia (tema, título, pergunta) */
export interface DayTheme {
  t: string
  title: string
  ask: string
}

/**
 * Monta a jornada:
 * - 'semana': 7 dias de um tema, depois o próximo
 * - 'misturado': um tema diferente a cada dia (Oração, Sabedoria, Fé, Oração…)
 */
export function buildJourney(ids: string[], mode: 'semana' | 'misturado') {
  const themes = ids.map((id) => THEME[id]).filter(Boolean)
  const order: [Theme, ThemeDay][] = []
  if (mode === 'semana') themes.forEach((t) => t.days.forEach((dd) => order.push([t, dd])))
  else for (let i = 0; i < 7; i++) themes.forEach((t) => order.push([t, t.days[i]]))
  return {
    days: order.map(([, dd]) => dd.read),
    themes: order.map(([t, dd]): DayTheme => ({ t: t.id, title: dd.title, ask: dd.ask })),
  }
}
