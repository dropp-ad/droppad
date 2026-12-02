begin;

create table if not exists public.campanhas_ocultas (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{0,179}$')
);
alter table public.campanhas_ocultas enable row level security;
revoke all on public.campanhas_ocultas from anon, authenticated;

create or replace function public.listar_campanhas_ocultas()
returns text[]
language sql stable security definer set search_path = ''
as $$
  select coalesce(array_agg(id order by id), array[]::text[])
  from public.campanhas_ocultas;
$$;

create or replace function public.moderar_campanha(campanha_id text, ocultar boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.admins a join auth.users u on u.id = a.user_id
    where a.user_id = auth.uid() and lower(u.email) = 'pedrorosas20@gmail.com'
      and u.email_confirmed_at is not null
  ) then
    raise exception 'Acesso restrito' using errcode = '42501';
  end if;
  if ocultar then
    insert into public.campanhas_ocultas (id) values (campanha_id) on conflict do nothing;
  else
    delete from public.campanhas_ocultas where id = campanha_id;
  end if;
end;
$$;

revoke all on function public.listar_campanhas_ocultas() from public;
grant execute on function public.listar_campanhas_ocultas() to anon, authenticated;
revoke all on function public.moderar_campanha(text, boolean) from public, anon;
grant execute on function public.moderar_campanha(text, boolean) to authenticated;

commit;
