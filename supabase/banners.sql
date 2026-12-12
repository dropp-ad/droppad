-- Impressões e cliques dos banners do feed (portfinder.work, Especial de Natal).
-- Rode uma vez no Supabase: SQL Editor → New query → cole tudo → Run.
-- Depende de supabase/acessos.sql (tabela admins).

-- 1) cada impressão ou clique vira uma linha; o site só grava, nunca lê
create table if not exists public.banner_events (
  id      bigint generated always as identity primary key,
  at      timestamptz not null default now(),
  banner  text not null check (char_length(banner) between 1 and 40),
  tipo    text not null check (tipo in ('impressao', 'clique')),
  visitor text not null check (char_length(visitor) between 8 and 64),
  device  text check (device in ('mobile', 'desktop')),
  country text check (char_length(country) <= 2)
);
create index if not exists banner_events_at_idx on public.banner_events (at);

alter table public.banner_events enable row level security;
drop policy if exists "registrar evento de banner" on public.banner_events;
create policy "registrar evento de banner" on public.banner_events for insert to anon, authenticated with check (true);
grant insert on public.banner_events to anon, authenticated;
revoke select, update, delete on public.banner_events from anon, authenticated;

-- 2) números para a aba Banners do painel (só admins)
create or replace function public.painel_banners(dias int default 30)
returns jsonb language plpgsql security definer set search_path = public as $$
declare desde timestamptz := now() - make_interval(days => greatest(1, least(dias, 365)));
begin
  if not exists (select 1 from public.admins where user_id = auth.uid()) then
    raise exception 'acesso restrito';
  end if;
  return jsonb_build_object(
    'banners', coalesce((select jsonb_agg(jsonb_build_object(
        'banner', banner,
        'impressoes', count(*) filter (where tipo = 'impressao'),
        'pessoas_viram', count(distinct visitor) filter (where tipo = 'impressao'),
        'cliques', count(*) filter (where tipo = 'clique'),
        'pessoas_clicaram', count(distinct visitor) filter (where tipo = 'clique'),
        'impressoes_hoje', count(*) filter (where tipo = 'impressao' and at >= date_trunc('day', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo'),
        'cliques_hoje', count(*) filter (where tipo = 'clique' and at >= date_trunc('day', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo'),
        'primeiro', min(at)
      ) order by banner) from banner_events where at >= desde group by banner), '[]'::jsonb),
    'por_dia', coalesce((select jsonb_agg(jsonb_build_object('dia', dia, 'banner', banner, 'impressoes', i, 'cliques', c) order by dia) from (
        select (at at time zone 'America/Sao_Paulo')::date dia, banner,
               count(*) filter (where tipo = 'impressao') i, count(*) filter (where tipo = 'clique') c
        from banner_events where at >= desde group by 1, 2) x), '[]'::jsonb),
    'paises', coalesce((select jsonb_agg(jsonb_build_object('banner', banner, 'cc', country, 'cliques', c) order by c desc) from (
        select banner, coalesce(country, '?') country, count(*) c from banner_events
        where at >= desde and tipo = 'clique' group by 1, 2 order by c desc limit 30) y), '[]'::jsonb)
  );
end $$;
revoke all on function public.painel_banners(int) from public, anon;
grant execute on function public.painel_banners(int) to authenticated;
