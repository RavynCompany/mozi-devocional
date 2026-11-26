# Mozi's Devocional 🐱📖🐭

App da Gatinha (Anna) e do Ratinho (Vini) para lerem a Bíblia juntos: um plano de leitura em comum, cada um marca quando leu e os dois conquistam metas **juntos**, sem placar.

O app mostra só a referência (ex.: *João 3*); a leitura é na Bíblia de vocês.

## O que tem

- **Planos de leitura:** Bíblia em 1 ano (AT + NT, ou em ordem), Novo Testamento, Evangelhos, Salmos, Provérbios em 1 mês, ou um livro por vez, escolhendo quantos capítulos por dia.
- **Leitura de hoje:** cada um segue do ponto em que parou. Perder um dia não acumula.
- **Os dois:** quem já leu hoje, sequência de dias seguidos juntos, metas (3, 7, 30, 100, 365 dias…) e comemoração quando os dois leem no mesmo dia 🎉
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
| `src/screens` | Home, Dia, Plano, Novo plano, Metas, Ajustes, Login, Escolher perfil |
| `src/lib/bible.ts` | Os 66 livros e o número de capítulos |
| `src/lib/plans.ts` | Modelos de plano e como os capítulos são divididos por dia |
| `src/lib/progress.ts` · `goals.ts` | Sequência juntos, progresso e metas |
| `src/data` | Supabase (sincronizado), modo offline e modo demo |
| `src/components/Avatar.tsx` | Gatinha e Ratinho em SVG (com bibliazinha 📖) |

Ícones: edite `public/icon.svg` e rode `node scripts/icons.cjs` (precisa do Playwright).
