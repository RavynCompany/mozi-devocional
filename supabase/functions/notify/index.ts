// 🔔 Notificações do Mozi's Devocional
// - { action: 'read', text } (usuário logado): avisa o mozi que você terminou a leitura
// - { action: 'plan', text } (usuário logado): avisa que tem plano novo
// - { action: 'note', text } (usuário logado): o mozi escreveu o que ficou no coração
// - { action: 'letter', text } (usuário logado): chegou cartinha selada
// - { action: 'test' } (usuário logado): manda uma notificação de teste pra você
// - { action: 'reminder' } (agendamento de hora em hora, header x-cron-secret):
//   no horário escolhido, lembra quem ainda não leu hoje
import webpush from 'npm:web-push@3.6.7'
import { createClient } from 'npm:@supabase/supabase-js@2.49.4'

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
webpush.setVapidDetails('https://mozi-devocional.vercel.app', Deno.env.get('VAPID_PUBLIC_KEY')!, Deno.env.get('VAPID_PRIVATE_KEY')!)

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
type Who = 'anna' | 'vini'
const other = (w: Who): Who => (w === 'anna' ? 'vini' : 'anna')

async function log(kind: string, profile: string, endpoint: string, status: number | null, error: string | null) {
  await admin.from('push_log').insert({ kind, profile_id: profile, endpoint_host: new URL(endpoint).host, status, error })
}

async function pushTo(profile: Who, payload: { title: string; body: string; url: string }, kind: string) {
  const { data: subs } = await admin.from('push_subscriptions').select('endpoint, subscription').eq('profile_id', profile)
  let sent = 0
  await Promise.all(
    (subs ?? []).map(async (s) => {
      try {
        const res = await webpush.sendNotification(s.subscription, JSON.stringify(payload), { TTL: 60 * 60 * 6, urgency: 'high' })
        sent++
        await log(kind, profile, s.endpoint, res.statusCode, null)
      } catch (e) {
        const err = e as { statusCode?: number; body?: string; message?: string }
        await log(kind, profile, s.endpoint, err.statusCode ?? null, (err.body || err.message || String(e)).slice(0, 500))
        if (err.statusCode === 404 || err.statusCode === 410) await admin.from('push_subscriptions').delete().eq('endpoint', s.endpoint)
      }
    }),
  )
  return sent
}

/** Data e hora no Brasil */
function brNow() {
  const br = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }))
  return { date: br.toLocaleDateString('sv'), hour: br.getHours(), br }
}
/** Começo do dia de hoje no Brasil, em UTC (Brasil = UTC-3) */
const brDayStartUtc = (date: string) => new Date(`${date}T00:00:00-03:00`).toISOString()

const REMINDER: Record<Who, string[]> = {
  // a GATINHA recebe (falado pelo Ratinho)
  anna: [
    '🐭 Gatinha, bora ler a Palavra hoje? Tô te esperando 📖',
    '🐭 Ainda dá tempo da leitura de hoje, mozin 🙏',
    '🐭 “Lâmpada para os meus pés é a tua palavra.” Bora ler? 💙',
  ],
  // o RATINHO recebe (falado pela Gatinha)
  vini: [
    '🐱 Ratinho, bora ler a Palavra hoje? Tô te esperando 📖',
    '🐱 Ainda dá tempo da leitura de hoje, mozão 🙏',
    '🐱 “Lâmpada para os meus pés é a tua palavra.” Bora ler? 💜',
  ],
}

async function whoAmI(req: Request): Promise<Who | null> {
  const jwt = (req.headers.get('Authorization') ?? '').replace('Bearer ', '')
  const { data } = await admin.auth.getUser(jwt)
  if (!data.user) return null
  const { data: pu } = await admin.from('profile_users').select('profile_id').eq('user_id', data.user.id).maybeSingle()
  return (pu?.profile_id as Who) ?? null
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const body = await req.json().catch(() => ({}))

  // ⏰ Lembrete diário (agendamento)
  if (body.action === 'reminder') {
    if (req.headers.get('x-cron-secret') !== Deno.env.get('CRON_SECRET')) return json({ error: 'não autorizado' }, 401)
    const { data: cfg } = await admin.from('couple_settings').select('value').eq('key', 'lembrete_hora').maybeSingle()
    const { date, hour, br } = brNow()
    if (!cfg?.value || Number(cfg.value) !== hour) return json({ skipped: 'fora do horário', hora: cfg?.value ?? null, agora: hour })
    const since = brDayStartUtc(date)
    const dayOfYear = Math.floor((br.getTime() - new Date(br.getFullYear(), 0, 0).getTime()) / 86400000)
    let sent = 0
    for (const who of ['anna', 'vini'] as Who[]) {
      const { count: read } = await admin.from('readings').select('id', { count: 'exact', head: true }).eq('profile_id', who).gte('read_at', since)
      if (read) continue
      // Não lembra duas vezes no mesmo dia
      const { count: already } = await admin.from('push_log').select('id', { count: 'exact', head: true }).eq('profile_id', who).eq('kind', 'lembrete').gte('created_at', since)
      if (already) continue
      const list = REMINDER[who]
      sent += await pushTo(who, { title: 'O jardim tá esperando 🌷', body: list[dayOfYear % list.length], url: '/' }, 'lembrete')
    }
    return json({ sent })
  }

  const from = await whoAmI(req)
  if (!from) return json({ error: 'não autorizado' }, 401)

  if (body.action === 'test') {
    const sent = await pushTo(from, { title: 'Nosso Jardim 🔔', body: 'Notificação funcionando! 🙏', url: '/' }, 'teste')
    return json({ sent })
  }

  const PAYLOADS: Record<string, (text: string) => { title: string; body: string; url: string }> = {
    read: (t) => ({ title: from === 'anna' ? '🌱 A Gatinha leu hoje' : '🌱 O Ratinho leu hoje', body: t || 'Leitura feita 🙏', url: '/' }),
    plan: (t) => ({ title: '📖 Plano novo no jardim', body: t || 'Tem plano de leitura novo!', url: '/#/plano' }),
    note: (t) => ({ title: from === 'anna' ? '🌸 O que ficou no coração da Gatinha' : '🌸 O que ficou no coração do Ratinho', body: `“${t}”`, url: '/' }),
    letter: (t) => ({ title: from === 'anna' ? '💌 A Gatinha te mandou uma cartinha selada' : '💌 O Ratinho te mandou uma cartinha selada', body: t || 'Só abre quando chegar o dia 😉', url: '/#/cartinhas' }),
  }
  if (PAYLOADS[body.action]) {
    const text = String(body.text ?? '').slice(0, 200)
    const sent = await pushTo(other(from), PAYLOADS[body.action](text), body.action)
    return json({ ok: true, sent })
  }

  return json({ error: 'ação desconhecida' }, 400)
})
