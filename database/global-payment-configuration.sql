-- WELI international payment configuration
-- Applied to the hosted Supabase project on 2026-12-26.
-- Only Côte d’Ivoire is enabled initially. Other countries stay unavailable
-- until their currency wallet and a verified local payment provider are ready.

create table if not exists public.weli_supported_countries (
  country_code text primary key check (country_code ~ '^[A-Z]{2}$'),
  country_name text not null,
  country_aliases text[] not null default '{}',
  currency_code text not null check (currency_code ~ '^[A-Z]{3}$'),
  currency_name text not null,
  enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.weli_country_payment_methods (
  id uuid primary key default gen_random_uuid(),
  country_code text not null references public.weli_supported_countries(country_code) on delete cascade,
  direction text not null check (direction in ('deposit','withdrawal')),
  method_code text not null check (method_code ~ '^[a-z0-9_]{2,40}$'),
  method_label text not null,
  currency_code text not null check (currency_code ~ '^[A-Z]{3}$'),
  enabled boolean not null default false,
  min_amount numeric(20,2),
  max_amount numeric(20,2),
  instructions text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(country_code,direction,method_code),
  check (min_amount is null or min_amount >= 0),
  check (max_amount is null or max_amount > 0),
  check (min_amount is null or max_amount is null or max_amount >= min_amount)
);

alter table public.weli_supported_countries enable row level security;
alter table public.weli_country_payment_methods enable row level security;
revoke all on public.weli_supported_countries from anon, authenticated;
revoke all on public.weli_country_payment_methods from anon, authenticated;

insert into public.weli_supported_countries(country_code,country_name,country_aliases,currency_code,currency_name,enabled)
values ('CI','Côte d’Ivoire',array['Côte d’Ivoire','Côte d''Ivoire','Cote d’Ivoire','Cote d''Ivoire','Ivory Coast'],'XOF','Franc CFA BCEAO',true)
on conflict(country_code) do update set country_name=excluded.country_name,country_aliases=excluded.country_aliases,currency_code=excluded.currency_code,currency_name=excluded.currency_name,enabled=true,updated_at=now();

insert into public.weli_country_payment_methods(country_code,direction,method_code,method_label,currency_code,enabled,instructions)
values
('CI','deposit','orange_money','Orange Money','XOF',true,'Effectuez le transfert puis indiquez la référence de transaction.'),
('CI','deposit','mtn_money','MTN Money','XOF',true,'Effectuez le transfert puis indiquez la référence de transaction.'),
('CI','deposit','moov_money','Moov Money','XOF',true,'Effectuez le transfert puis indiquez la référence de transaction.'),
('CI','deposit','wave','Wave','XOF',true,'Effectuez le transfert puis indiquez la référence de transaction.'),
('CI','withdrawal','orange_money','Orange Money','XOF',true,'Indiquez le numéro et le nom du titulaire du compte.'),
('CI','withdrawal','mtn_money','MTN Money','XOF',true,'Indiquez le numéro et le nom du titulaire du compte.'),
('CI','withdrawal','moov_money','Moov Money','XOF',true,'Indiquez le numéro et le nom du titulaire du compte.'),
('CI','withdrawal','wave','Wave','XOF',true,'Indiquez le numéro et le nom du titulaire du compte.')
on conflict(country_code,direction,method_code) do update set method_label=excluded.method_label,currency_code=excluded.currency_code,enabled=excluded.enabled,instructions=excluded.instructions,updated_at=now();

create or replace function private.guard_weli_payment_method()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_country text; v_direction text;
begin
  select p.country into v_country from public.profiles p where p.id = new.user_id;
  if v_country is null or btrim(v_country) = '' then
    raise exception 'Renseignez votre pays dans votre profil avant cette opération';
  end if;
  v_direction := case when tg_table_name = 'weli_deposit_requests' then 'deposit' else 'withdrawal' end;
  if not exists (
    select 1 from public.weli_supported_countries c
    join public.weli_country_payment_methods m on m.country_code = c.country_code
    where c.enabled and m.enabled and m.direction = v_direction
      and m.method_code = new.payment_method and m.currency_code = c.currency_code
      and (lower(btrim(c.country_name)) = lower(btrim(v_country))
        or exists (select 1 from unnest(c.country_aliases) a(alias)
                   where lower(btrim(a.alias)) = lower(btrim(v_country))))
  ) then
    raise exception 'Ce moyen de paiement n’est pas activé pour le pays de votre profil';
  end if;
  return new;
end;
$$;

drop trigger if exists weli_guard_deposit_country_method on public.weli_deposit_requests;
create trigger weli_guard_deposit_country_method before insert on public.weli_deposit_requests
for each row execute function private.guard_weli_payment_method();

drop trigger if exists weli_guard_withdrawal_country_method on public.weli_withdrawal_requests;
create trigger weli_guard_withdrawal_country_method before insert on public.weli_withdrawal_requests
for each row execute function private.guard_weli_payment_method();

create or replace function public.get_weli_payment_options(p_direction text)
returns table(method_code text, method_label text, currency_code text, instructions text, min_amount numeric, max_amount numeric)
language plpgsql security definer set search_path = ''
as $$
declare v_uid uuid := auth.uid(); v_country text;
begin
  if v_uid is null then raise exception 'Authentification requise'; end if;
  if p_direction not in ('deposit','withdrawal') then raise exception 'Type d’opération invalide'; end if;
  select p.country into v_country from public.profiles p where p.id = v_uid;
  return query
  select m.method_code,m.method_label,m.currency_code,m.instructions,m.min_amount,m.max_amount
  from public.weli_supported_countries c
  join public.weli_country_payment_methods m on m.country_code = c.country_code
  where c.enabled and m.enabled and m.direction = p_direction and m.currency_code = c.currency_code
    and (lower(btrim(c.country_name)) = lower(btrim(coalesce(v_country,'')))
      or exists (select 1 from unnest(c.country_aliases) a(alias)
                 where lower(btrim(a.alias)) = lower(btrim(coalesce(v_country,'')))))
  order by m.method_label;
end;
$$;

revoke all on function public.get_weli_payment_options(text) from public, anon;
grant execute on function public.get_weli_payment_options(text) to authenticated;
