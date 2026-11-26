# Nosso Jardim 🐱🌸🐭

O devocional da Gatinha (Anna) e do Ratinho (Vini): um plano de leitura bíblica em comum, e **um jardim que cresce** com as leituras dos dois. Sem placar, só juntos.

O app mostra só a referência (ex.: *João 3*); a leitura é na Bíblia de vocês.

## O que tem

- **Jornada de temas 🌈:** 15 temas (Oração, Sabedoria, Obediência, Fé, Amor, Perdão, Gratidão, Esperança, Confiança, Humildade, Nós dois, Espírito Santo, Graça, A Palavra, Perseverança), 7 leituras cada, com trechos de toda a Bíblia, um título e uma pergunta pra conversarem. Uma semana por tema ou um tema por dia; os temas ficam em `src/lib/themes.ts`.
- **Outros planos:** Bíblia em 1 ano (AT + NT, ou em ordem), Novo Testamento, Evangelhos, Salmos, Provérbios em 1 mês, ou um livro por vez, escolhendo quantos capítulos por dia.
- **Leitura de hoje:** cada um segue do ponto em que parou. Perder um dia não acumula.
- **O jardim:** cada dia em que os dois leem nasce uma flor (margarida, tulipa, lavanda, rosinha, girassol, campânula); se só um leu, nasce um brotinho. Nada murcha se perderem um dia. O céu acompanha a hora (amanhecer, dia, pôr do sol, noite estrelada).
- **A árvore (Salmo 1):** cresce com os dias lendo juntos: semente → broto → mudinha → arvorezinha → árvore → florida → com frutos → frondosa com passarinhos.
- **O que ficou no coração:** depois de ler, uma frase opcional que fica guardada na flor do dia. Toque numa flor pra ler.
- **Cartinhas seladas 💌:** um escreve pro outro, e a carta só abre quando os dois completarem X dias lendo juntos.
- **Notificações:** "a Gatinha leu hoje 🙏", plano novo e lembrete diário no horário escolhido (só para quem ainda não leu).
- **Funciona sem internet:** marca a leitura offline e sincroniza quando o sinal volta.

## Rodar no computador

```bash
npm install
npm run dev
```

Sem `.env.local`, o app abre em **modo demo** e salva tudo só no navegador.

## Infra

| O quê | Onde |
|---|---|
| Banco + login | Supabase `mozi-devocional` (região São Paulo). Schema em `supabase/schema.sql` |
| Notificações | Edge Function `supabase/functions/notify` + agendamento `devocional-lembrete` (pg_cron, de hora em hora) |
| Hospedagem | Vercel `mozi-devocional`, publicada com `scripts/deploy.sh` |

Variáveis (ver `.env.example`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_VAPID_PUBLIC_KEY`.
Segredos da função no Supabase: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `CRON_SECRET`.

## Nos iPhones

1. Abra o link da Vercel no **Safari** → **Compartilhar → Adicionar à Tela de Início**.
2. Cada um cria a conta e escolhe o perfil (Gatinha ou Ratinho).
3. Em ⚙︎ Ajustes, ligue as notificações e escolha o horário do lembrete.
4. Depois que os dois tiverem conta, desligue **Allow new users to sign up** no Supabase (Authentication → Sign In / Providers).

## Estrutura

| Pasta | O que tem |
|---|---|
| `src/screens` | Home (jardim), Dia, Plano, Novo plano, Estações, Cartinhas, Ajustes, Login, Escolher perfil |
| `src/lib/bible.ts` | Os 66 livros e o número de capítulos |
| `src/lib/plans.ts` | Modelos de plano e como os capítulos são divididos por dia |
| `src/lib/progress.ts` · `garden.ts` | Sequência juntos, flores, estações da árvore e céu |
| `src/components/Garden.tsx` · `Flower.tsx` · `Tree.tsx` | O jardim desenhado em SVG |
| `src/data` | Supabase (sincronizado), modo offline e modo demo |
| `src/components/Avatar.tsx` | Gatinha e Ratinho em SVG (com bibliazinha 📖) |

Ícones: edite `public/icon.svg` e rode `node scripts/icons.cjs` (precisa do Playwright).
