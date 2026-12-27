-- WELI production security hardening
-- Apply after WELI tables and their base member policies exist.
-- Restrict Data API privileges and keep administrator access behind is_weli_admin().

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

-- Only the operations used by the current member/admin interface.
grant select, insert, update on table public.weli_member_documents to authenticated;
grant select, insert, update on table public.weli_projects to authenticated;
grant select on table public.weli_referrals to authenticated;
grant select, insert, update on table public.weli_support_requests to authenticated;

-- Public visitors may only read projects allowed by the public RLS policy.
grant select on table public.weli_projects to anon;

-- Documents: member read/upload own files; administrators read all and review.
drop policy if exists "WELI admins manage member documents" on public.weli_member_documents;
drop policy if exists "WELI admins review member documents" on public.weli_member_documents;
drop policy if exists "Members view own documents" on public.weli_member_documents;
create policy "Members and admins view member documents"
on public.weli_member_documents
for select to authenticated
using ((select auth.uid()) = user_id or (select public.is_weli_admin()));
create policy "WELI admins review member documents"
on public.weli_member_documents
for update to authenticated
using ((select public.is_weli_admin()))
with check ((select public.is_weli_admin()));

-- Projects: public reads open projects; members read their own; admins read all.
-- Members submit their own projects; admins may create drafts and update projects.
drop policy if exists "Published WELI projects are public" on public.weli_projects;
drop policy if exists "WELI admins manage projects" on public.weli_projects;
drop policy if exists "Members view their own projects" on public.weli_projects;
drop policy if exists "Members submit their own projects" on public.weli_projects;
drop policy if exists "WELI admins update projects" on public.weli_projects;
create policy "Members and admins view allowed projects"
on public.weli_projects
for select to anon, authenticated
using (
  status = 'open'
  or ((select auth.uid()) = created_by)
  or (select public.is_weli_admin())
);
create policy "Members and admins submit projects"
on public.weli_projects
for insert to authenticated
with check (
  (((select auth.uid()) = created_by) and status = 'submitted')
  or (select public.is_weli_admin())
);
create policy "WELI admins update projects"
on public.weli_projects
for update to authenticated
using ((select public.is_weli_admin()))
with check ((select public.is_weli_admin()));

-- Referrals are read-only in the current member/admin interface.
drop policy if exists "WELI admins manage referrals" on public.weli_referrals;
drop policy if exists "Members view referrals they sent" on public.weli_referrals;
create policy "Members and admins view referrals"
on public.weli_referrals
for select to authenticated
using (
  (select auth.uid()) = referrer_user_id
  or (select public.is_weli_admin())
);

-- Support: members create/read own tickets; admins read all and reply.
drop policy if exists "WELI admins manage support requests" on public.weli_support_requests;
drop policy if exists "Members view own support requests" on public.weli_support_requests;
drop policy if exists "WELI admins reply to support requests" on public.weli_support_requests;
create policy "Members and admins view support requests"
on public.weli_support_requests
for select to authenticated
using (
  (select auth.uid()) = user_id
  or (select public.is_weli_admin())
);
create policy "WELI admins reply to support requests"
on public.weli_support_requests
for update to authenticated
using ((select public.is_weli_admin()))
with check ((select public.is_weli_admin()));

-- Storage documents remain private; admins can read files through the guarded helper.
alter policy "WELI admins read member document files"
on storage.objects
using (
  bucket_id = 'weli-member-documents'
  and (select public.is_weli_admin())
);

commit;
