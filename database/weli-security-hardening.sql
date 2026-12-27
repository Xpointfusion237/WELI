-- WELI production security hardening
-- Apply after the WELI tables and RLS policies exist.
-- Restrict Data API table privileges to the operations used by the application.
-- Row Level Security remains the row-level authorization boundary.

begin;

revoke all privileges on table
  public.profiles,
  public.notifications,
  public.wallet_transactions,
  public.weli_admins,
  public.weli_country_payment_methods,
  public.weli_deposit_requests,
  public.weli_member_documents,
  public.weli_projects,
  public.weli_referrals,
  public.weli_support_requests,
  public.weli_supported_countries,
  public.weli_wallet_status,
  public.weli_wallets,
  public.weli_withdrawal_requests
from anon, authenticated;

-- Member space.
grant select, update on table public.profiles to authenticated;
grant select, update on table public.notifications to authenticated;
grant select on table public.wallet_transactions to authenticated;
grant select on table public.weli_wallets to authenticated;
grant select, insert on table public.weli_deposit_requests to authenticated;
grant select on table public.weli_withdrawal_requests to authenticated;

-- Member operations and administrator-managed modules.
grant select, insert, update, delete on table public.weli_member_documents to authenticated;
grant select, insert, update, delete on table public.weli_projects to authenticated;
grant select, insert, update, delete on table public.weli_referrals to authenticated;
grant select, insert, update, delete on table public.weli_support_requests to authenticated;

-- Public visitors may read projects, but RLS limits this to status='open'.
grant select on table public.weli_projects to anon;

-- Use the SECURITY DEFINER admin predicate in policies. Direct reads of
-- weli_admins are intentionally not granted to API roles.
alter policy "WELI admins manage member documents"
on public.weli_member_documents
using ((select public.is_weli_admin()))
with check ((select public.is_weli_admin()));

alter policy "WELI admins manage projects"
on public.weli_projects
using ((select public.is_weli_admin()))
with check ((select public.is_weli_admin()));

alter policy "WELI admins manage referrals"
on public.weli_referrals
using ((select public.is_weli_admin()))
with check ((select public.is_weli_admin()));

alter policy "WELI admins manage support requests"
on public.weli_support_requests
using ((select public.is_weli_admin()))
with check ((select public.is_weli_admin()));

alter policy "WELI admins read member document files"
on storage.objects
using (
  bucket_id = 'weli-member-documents'
  and (select public.is_weli_admin())
);

commit;
