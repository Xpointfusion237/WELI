alter table public.profiles
  add column if not exists risk_acknowledged_at timestamptz,
  add column if not exists participation_consent_at timestamptz;

create or replace function private.handle_weli_new_user()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  m jsonb := new.raw_user_meta_data;
  dob date;
  v_country text := coalesce(nullif(trim(m ->> 'country'), ''), 'Côte d’Ivoire');
  v_currency text := 'XOF';
  v_bonus bigint := 656;
begin
  dob := nullif(m ->> 'date_of_birth','')::date;

  if dob is null or dob > (current_date - interval '18 years')::date then
    raise exception 'Date de naissance invalide : inscription réservée aux 18 ans et plus';
  end if;

  if coalesce((m ->> 'terms_accepted')::boolean, false) is not true
     or coalesce((m ->> 'risk_accepted')::boolean, false) is not true
     or coalesce((m ->> 'participation_accepted')::boolean, false) is not true then
    raise exception 'Les trois conditions obligatoires de WELI doivent être acceptées séparément';
  end if;

  if lower(v_country) in ('cameroun','gabon') then
    v_currency := 'XAF';
  elsif lower(v_country) in ('côte d’ivoire','cote d’ivoire','burkina faso','mali','sénégal','senegal','bénin','benin','togo','niger') then
    v_currency := 'XOF';
  else
    v_bonus := 0;
    v_currency := 'UNCONFIGURED';
  end if;

  insert into public.profiles (
    id, first_name, last_name, country, city, phone, date_of_birth,
    terms_accepted_at, terms_version, risk_acknowledged_at,
    participation_consent_at, avatar_path
  ) values (
    new.id, trim(coalesce(m ->> 'first_name','')),
    trim(coalesce(m ->> 'last_name','')), v_country,
    trim(coalesce(m ->> 'city','')), trim(coalesce(m ->> 'phone','')),
    dob, now(), coalesce(nullif(m ->> 'terms_version',''), 'v2'),
    now(), now(), nullif(m ->> 'avatar_path','')
  );

  insert into public.weli_wallets (
    user_id, balance_xof, bonus_xof, deposited_xof,
    minimum_reserve_xof, currency_code, activation_at
  ) values (new.id, v_bonus, v_bonus, 0, v_bonus, v_currency, null);

  if v_bonus > 0 then
    insert into public.wallet_transactions (
      user_id, transaction_type, amount_xof, status, reference, description
    ) values (
      new.id, 'credit', v_bonus, 'completed',
      'WELCOME-' || new.id::text,
      'Bonus de bienvenue équivalent à 1 EUR, crédité automatiquement'
    );
  end if;

  return new;
end;
$function$;
