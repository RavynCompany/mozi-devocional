-- Mozi's Devocional: rode isso no Supabase em SQL Editor > New query > Run.

-- Quem é quem (cada perfil tem um dono só)
create table if not exists public.profile_users (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  profile_id text not null unique check (profile_id in ('anna', 'vini'))
);

-- 📖 Planos de leitura (só um ativo por vez). "days" guarda as leituras de cada dia:
-- [[["JHN",1,3]], [["JHN",4,6]], ...]  (livro, capítulo inicial, capítulo final)
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  template text not null,
  days jsonb not null,
  started_on date not null default current_date,
  finished_at timestamptz,
  active boolean not null default true,
  created_by text not null check (created_by in ('anna', 'vini')),
  created_at timestamptz not null default now()
);

-- ✅ Quem leu qual dia do plano
create table if not exists public.readings (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans(id) on delete cascade,
  day_index int not null check (day_index >= 0),
  profile_id text not null check (profile_id in ('anna', 'vini')),
  marked_by text not null check (marked_by in ('anna', 'vini')),
  read_at timestamptz not null default now(),
  unique (plan_id, day_index, profile_id)
);
create index if not exists readings_profile_idx on public.readings (profile_id, read_at);

-- ⚙️ Ajustes do casal
create table if not exists public.couple_settings (
  key text primary key check (key in ('lembrete_hora')),
  value text,
  updated_at timestamptz not null default now()
);

-- 🔔 Inscrições de notificação (Web Push) de cada aparelho
create table if not exists public.push_subscriptions (
  endpoint text primary key,
  profile_id text not null check (profile_id in ('anna', 'vini')),
  subscription jsonb not null,
  created_at timestamptz not null default now()
);

-- Registro dos envios de push (diagnóstico e pra não lembrar duas vezes; só o servidor usa)
create table if not exists public.push_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text,
  profile_id text,
  endpoint_host text,
  status int,
  error text
);

-- Perfil do usuário logado (null = ninguém de fora)
create or replace function public.my_profile() returns text
language sql stable security definer set search_path = public as $$
  select profile_id from public.profile_users where user_id = auth.uid()
$$;

alter table public.profile_users enable row level security;
alter table public.plans enable row level security;
alter table public.readings enable row level security;
alter table public.couple_settings enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.push_log enable row level security;

-- Só vocês dois (contas que escolheram um perfil) enxergam e mexem nos dados
drop policy if exists "ver perfis" on public.profile_users;
create policy "ver perfis" on public.profile_users for select to authenticated using (true);
drop policy if exists "escolher perfil" on public.profile_users;
create policy "escolher perfil" on public.profile_users for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "casal: planos" on public.plans;
create policy "casal: planos" on public.plans for all to authenticated
  using (public.my_profile() is not null) with check (public.my_profile() is not null);
-- Qualquer um dos dois marca a leitura dos dois (às vezes só um está com o celular)
drop policy if exists "casal: leituras" on public.readings;
create policy "casal: leituras" on public.readings for all to authenticated
  using (public.my_profile() is not null) with check (public.my_profile() is not null);
drop policy if exists "casal: ajustes" on public.couple_settings;
create policy "casal: ajustes" on public.couple_settings for all to authenticated
  using (public.my_profile() is not null) with check (public.my_profile() is not null);
drop policy if exists "casal: push" on public.push_subscriptions;
create policy "casal: push" on public.push_subscriptions for all to authenticated
  using (public.my_profile() is not null) with check (public.my_profile() is not null);

-- Sincronização em tempo real entre os celulares
alter publication supabase_realtime add table public.plans, public.readings, public.couple_settings;

-- 🌱 "O que ficou no coração" de cada leitura
alter table public.readings add column if not exists note text check (note is null or char_length(note) <= 280);

-- 💌 Cartinhas seladas: só abrem quando os dois completam X dias lendo juntos
create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  from_profile text not null check (from_profile in ('anna', 'vini')),
  to_profile text not null check (to_profile in ('anna', 'vini')),
  text text not null check (char_length(text) between 1 and 2000),
  unlock_days int not null check (unlock_days >= 1),
  opened_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.letters enable row level security;
-- Os dois têm acesso no banco; o app só mostra o texto pra quem recebe quando a carta abre
drop policy if exists "casal: cartas" on public.letters;
create policy "casal: cartas" on public.letters for all to authenticated
  using (public.my_profile() is not null) with check (public.my_profile() is not null);
alter publication supabase_realtime add table public.letters;

-- 🌈 Planos temáticos: tema, título e pergunta de cada dia
alter table public.plans add column if not exists themes jsonb;
