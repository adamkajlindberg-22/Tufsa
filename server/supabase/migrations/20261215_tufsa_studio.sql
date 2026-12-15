-- Tufsa Studion: gränser för AI-bilder. Bara servern (service role) läser och skriver här.
create table if not exists public.tufsa_ai_usage (
  day date not null default (now() at time zone 'Europe/Stockholm')::date,
  who text not null,            -- 'g' för hela butiken, 'd:<enhet>' eller 'i:<ip-hash>'
  n int not null default 0,
  primary key (day, who)
);
alter table public.tufsa_ai_usage enable row level security;

-- tar en AI-bild ur dagens kvot: per enhet, per IP och för hela butiken
create or replace function public.tufsa_ai_take(p_device text, p_ip text, p_dev_max int default 6, p_ip_max int default 12, p_all_max int default 60)
returns text language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'Europe/Stockholm')::date; a int; b int; c int;
begin
  insert into tufsa_ai_usage(day, who, n) values (d, 'g', 0), (d, 'd:' || p_device, 0), (d, 'i:' || p_ip, 0) on conflict do nothing;
  select n into a from tufsa_ai_usage where day = d and who = 'g' for update;
  select n into b from tufsa_ai_usage where day = d and who = 'd:' || p_device for update;
  select n into c from tufsa_ai_usage where day = d and who = 'i:' || p_ip for update;
  if a >= p_all_max then return 'global_cap'; end if;
  if b >= p_dev_max or c >= p_ip_max then return 'daily_cap'; end if;
  update tufsa_ai_usage set n = n + 1 where day = d and who in ('g', 'd:' || p_device, 'i:' || p_ip);
  return 'ok';
end $$;

-- ger tillbaka en bild när AI-tjänsten inte lyckades
create or replace function public.tufsa_ai_give_back(p_device text, p_ip text)
returns void language sql security definer set search_path = public as $$
  update tufsa_ai_usage set n = greatest(0, n - 1)
  where day = (now() at time zone 'Europe/Stockholm')::date and who in ('g', 'd:' || p_device, 'i:' || p_ip);
$$;

revoke all on function public.tufsa_ai_take(text, text, int, int, int) from public, anon, authenticated;
revoke all on function public.tufsa_ai_give_back(text, text) from public, anon, authenticated;
