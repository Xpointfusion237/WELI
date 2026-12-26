-- OAuth users are created by Supabase Auth first, then must complete WELI's profile and all three consents.
create or replace function private.handle_weli_new_user()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  m jsonb := new.raw_user_meta_data;
  dob date;
  v_provider text := coalesce(new.raw_app_meta_data ->> 'provider', '');
  v_country text := coalesce(nullif(trim(m ->> 'country'), ''), 'Côte d’Ivoire');
  v_currency text := 'XOF';
  v_bonus bigint := 656;
begin
  if v_provider in ('google', 'facebook', 'linkedin_oidc') then
    return new;
  end if;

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

create or replace function public.complete_weli_oauth_registration(
  p_first_name text, p_last_name text, p_country text, p_city text,
  p_phone text, p_date_of_birth date, p_terms_accepted boolean,
  p_risk_accepted boolean, p_participation_accepted boolean,
  p_terms_version text default 'v2'
)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_provider text := coalesce(auth.jwt() -> 'app_metadata' ->> 'provider', '');
  v_country text := coalesce(nullif(trim(p_country), ''), 'Côte d’Ivoire');
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[[:space:]().-]', '', 'g');
  v_currency text := 'XOF';
  v_bonus bigint := 656;
begin
  if v_user_id is null then raise exception 'Connexion requise pour terminer l’inscription.'; end if;
  if v_provider not in ('google', 'facebook', 'linkedin_oidc') then
    raise exception 'Cette finalisation est réservée aux inscriptions sociales WELI.';
  end if;
  if exists (select 1 from public.profiles where id = v_user_id) then return; end if;
  if nullif(trim(p_first_name), '') is null or length(trim(p_first_name)) > 80
     or nullif(trim(p_last_name), '') is null or length(trim(p_last_name)) > 80
     or nullif(trim(p_city), '') is null or length(trim(p_city)) > 100
     or length(v_country) < 2 or length(v_country) > 100
     or v_phone !~ '^\+?[0-9]{8,15}$' then
    raise exception 'Renseigne correctement ton nom, prénom, pays, ville et téléphone.';
  end if;
  if p_date_of_birth is null or p_date_of_birth > (current_date - interval '18 years')::date then
    raise exception 'WELI est réservé aux personnes âgées de 18 ans ou plus.';
  end if;
  if coalesce(p_terms_accepted, false) is not true
     or coalesce(p_risk_accepted, false) is not true
     or coalesce(p_participation_accepted, false) is not true then
    raise exception 'Les trois conditions obligatoires doivent être acceptées.';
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
    terms_accepted_at, terms_version, risk_acknowledged_at, participation_consent_at
  ) values (
    v_user_id, trim(p_first_name), trim(p_last_name), v_country, trim(p_city),
    v_phone, p_date_of_birth, now(), coalesce(nullif(p_terms_version, ''), 'v2'), now(), now()
  );

  insert into public.weli_wallets (
    user_id, balance_xof, bonus_xof, deposited_xof,
    minimum_reserve_xof, currency_code, activation_at
  ) values (v_user_id, v_bonus, v_bonus, 0, v_bonus, v_currency, null);

  if v_bonus > 0 then
    insert into public.wallet_transactions (
      user_id, transaction_type, amount_xof, status, reference, description
    ) values (
      v_user_id, 'credit', v_bonus, 'completed',
      'WELCOME-' || v_user_id::text,
      'Bonus de bienvenue équivalent à 1 EUR, crédité automatiquement'
    );
  end if;
end;
$function$;

revoke all on function public.complete_weli_oauth_registration(text,text,text,text,text,date,boolean,boolean,boolean,text) from public, anon;
grant execute on function public.complete_weli_oauth_registration(text,text,text,text,text,date,boolean,boolean,boolean,text) to authenticated;
