-- =============================================================================
-- Ready or Not: Migration 005
-- Practice results, application plans, readable CV text, and corrected job facts
-- =============================================================================

-- 1. One row per question, task or card, holding the latest result.
create table public.practice_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('speaking', 'coding', 'card')),
  item_key text not null check (char_length(item_key) between 2 and 40),
  result smallint not null check (result between 0 and 2),
  practised_at timestamptz not null default now(),
  primary key (user_id, kind, item_key)
);
alter table public.practice_progress enable row level security;
create policy "practice_progress_own_select" on public.practice_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "practice_progress_own_insert" on public.practice_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "practice_progress_own_update" on public.practice_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update on public.practice_progress to authenticated;

-- 2. The plan for each application.
alter table public.application_workspaces
  add column if not exists closes_on date,
  add column if not exists interview_on date,
  add column if not exists submitted boolean not null default false,
  add column if not exists is_tracked boolean not null default false,
  add column if not exists ticked text[] not null default '{}';

-- 3. Text read from an uploaded CV, so interviews can use it after a reload.
alter table public.candidate_documents
  add column if not exists text_content text check (char_length(text_content) <= 8000);

-- 4. Let the owner promote an admin from the SQL editor, where there is no signed-in user.
--    API callers always have a user, and candidates still cannot change their own role.
create or replace function private.prevent_role_escalation()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.role is distinct from old.role and (select auth.uid()) is not null then
    if not exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    ) then
      raise exception 'Role changes require owner admin privileges.';
    end if;
  end if;
  new.updated_at = now();
  return new;
end;
$$;

-- 5. No published AI rule was found for these employers, so do not say that AI is allowed.
update public.programmes set ai_writing_policy = 'feedback_only' where ai_writing_policy = 'allowed';
