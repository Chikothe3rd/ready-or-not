-- =============================================================================
-- Ready or Not — Migration 001: Core 27-Table Schema, Indexes, RLS & Storage
-- Postgres 17 (Supabase) | Two-role model: candidate + owner admin
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- Private schema for internal trigger functions (never exposed via Data API)
-- -----------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 1. Identity & Tailoring (2 tables)
-- -----------------------------------------------------------------------------
create table public.discipline_tracks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  short_name text not null,
  description text not null,
  accent_color text not null default '#C26D2D',
  competencies_json jsonb not null default '[]'::jsonb,
  recommended_stage_plan_json jsonb not null default '[]'::jsonb,
  interview_focus_json jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'candidate' check (role in ('candidate', 'admin')),
  country_code char(2) not null default 'ZM',
  university_name text,
  degree_field text,
  degree_class text,
  graduation_year integer check (graduation_year is null or (graduation_year >= 2000 and graduation_year <= 2035)),
  primary_discipline_id uuid references public.discipline_tracks(id) on delete set null,
  secondary_disciplines jsonb not null default '[]'::jsonb,
  background_summary text,
  target_sectors jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_profiles_primary_discipline on public.profiles (primary_discipline_id);

-- Auto-create candidate profile on auth signup (restricted to private schema)
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_discipline_id uuid;
begin
  if new.raw_user_meta_data ? 'primary_discipline_slug' then
    select dt.id into v_discipline_id
    from public.discipline_tracks dt
    where dt.slug = new.raw_user_meta_data ->> 'primary_discipline_slug'
    limit 1;
  end if;

  insert into public.profiles (
    id,
    full_name,
    role,
    primary_discipline_id
  )
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1)),
    'candidate',
    v_discipline_id
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Prevent candidates from self-escalating their role column
create or replace function private.prevent_role_escalation()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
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

revoke all on function private.prevent_role_escalation() from public, anon;

drop trigger if exists trg_profiles_prevent_role_escalation on public.profiles;
create trigger trg_profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute function private.prevent_role_escalation();

-- -----------------------------------------------------------------------------
-- 2. Visual Concept Learning Lab (3 tables)
-- -----------------------------------------------------------------------------
create table public.learning_modules (
  id uuid primary key default gen_random_uuid(),
  discipline_track_id uuid not null references public.discipline_tracks(id) on delete cascade,
  slug text not null unique,
  title text not null,
  summary text not null,
  difficulty text not null default 'foundation' check (difficulty in ('foundation', 'intermediate', 'advanced')),
  estimated_minutes integer not null default 15,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index idx_learning_modules_discipline on public.learning_modules (discipline_track_id, sort_order);

create table public.learning_lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.learning_modules(id) on delete cascade,
  slug text not null unique,
  title text not null,
  concept_summary text not null,
  visual_type text not null check (visual_type in ('flow', 'comparison', 'formula', 'layers', 'matrix')),
  visual_payload_json jsonb not null default '{}'::jsonb,
  key_takeaways jsonb not null default '[]'::jsonb,
  quick_check_json jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index idx_learning_lessons_module on public.learning_lessons (module_id, sort_order);

create table public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.learning_lessons(id) on delete cascade,
  status text not null default 'started' check (status in ('started', 'completed')),
  check_passed boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create index idx_learning_progress_user on public.learning_progress (user_id, updated_at desc);

-- -----------------------------------------------------------------------------
-- 3. Opportunity Intelligence (5 tables)
-- -----------------------------------------------------------------------------
create table public.organisations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  sector text not null,
  country_code char(2) not null default 'ZM',
  website_url text,
  logo_initials text not null default 'RN',
  brand_color text not null default '#0F172A',
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.programmes (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  slug text not null unique,
  title text not null,
  programme_type text not null check (programme_type in ('graduate_trainee', 'internship', 'entry_level')),
  summary text not null default '',
  eligible_discipline_slugs text[] not null default '{}',
  country_code char(2) not null default 'ZM',
  currency_code char(3) not null default 'ZMW',
  status text not null default 'evergreen' check (status in ('open', 'upcoming', 'closed', 'evergreen')),
  opens_at timestamptz,
  closes_at timestamptz,
  ai_writing_policy text not null default 'allowed'
    check (ai_writing_policy in ('allowed', 'feedback_only', 'strictly_prohibited')),
  ai_policy_notes text,
  funnel_metrics jsonb not null default '{}'::jsonb,
  eligibility_rules jsonb not null default '{}'::jsonb,
  is_featured boolean not null default false,
  is_flagship boolean not null default false,
  last_verified_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_programmes_active_country_deadline
  on public.programmes (country_code, closes_at asc nulls last)
  where status in ('open', 'upcoming', 'evergreen');

create index idx_programmes_disciplines_gin
  on public.programmes using gin (eligible_discipline_slugs);

create index idx_programmes_organisation on public.programmes (organisation_id);

create table public.programme_stages (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.programmes(id) on delete cascade,
  stage_order integer not null,
  stage_type text not null check (stage_type in (
    'application', 'written_test', 'open_day', 'aptitude', 'psychometric',
    'essay', 'technical', 'screening_interview', 'panel_interview',
    'final_interview', 'statement_defence', 'offer'
  )),
  title text not null,
  description text not null,
  duration_minutes integer,
  pass_benchmark_pct numeric(5,2),
  unique (programme_id, stage_order)
);

create table public.programme_requirements (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.programmes(id) on delete cascade,
  requirement_type text not null check (requirement_type in ('document', 'academic', 'identity', 'essay_limit', 'skill')),
  code text not null,
  label text not null,
  is_mandatory boolean not null default true,
  constraints jsonb not null default '{}'::jsonb
);

create index idx_programme_requirements_programme on public.programme_requirements (programme_id);

create table public.programme_sources (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.programmes(id) on delete cascade,
  source_title text not null,
  source_url text not null,
  source_type text not null check (source_type in ('official_advert', 'recruitment_guide', 'annual_account', 'corporate_site')),
  verified_at timestamptz not null default now()
);

create index idx_programme_sources_programme on public.programme_sources (programme_id);

-- -----------------------------------------------------------------------------
-- 4. Simulations & Tailored Journeys (3 tables)
-- -----------------------------------------------------------------------------
create table public.simulation_templates (
  id uuid primary key default gen_random_uuid(),
  template_kind text not null check (template_kind in ('company_programme', 'discipline_journey')),
  programme_id uuid references public.programmes(id) on delete cascade,
  discipline_track_id uuid references public.discipline_tracks(id) on delete cascade,
  slug text not null unique,
  title text not null,
  disclaimer_text text not null default 'Independent practice simulation based on publicly published recruitment information. Not an official employer assessment or endorsement.',
  difficulty_level text not null default 'graduate' check (difficulty_level in ('foundation', 'graduate', 'competitive')),
  estimated_minutes integer not null default 90,
  stage_blueprint_json jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.simulation_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  template_id uuid not null references public.simulation_templates(id) on delete restrict,
  programme_id uuid references public.programmes(id) on delete set null,
  discipline_track_id uuid references public.discipline_tracks(id) on delete set null,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed', 'abandoned')),
  current_stage_order integer not null default 1,
  overall_score numeric(5,2),
  readiness_band text,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create index idx_simulation_runs_user_created on public.simulation_runs (user_id, started_at desc);

create table public.simulation_stage_runs (
  id uuid primary key default gen_random_uuid(),
  simulation_run_id uuid not null references public.simulation_runs(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  programme_stage_id uuid references public.programme_stages(id) on delete set null,
  stage_order integer not null,
  stage_type text not null,
  status text not null default 'ready' check (status in ('locked', 'ready', 'in_progress', 'passed', 'needs_retry')),
  score numeric(5,2),
  reference_id uuid,
  completed_at timestamptz
);

create index idx_simulation_stage_runs_run on public.simulation_stage_runs (simulation_run_id, stage_order);

-- -----------------------------------------------------------------------------
-- 5. Application Studio (4 tables)
-- -----------------------------------------------------------------------------
create table public.candidate_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  document_type text not null check (document_type in (
    'cv', 'cover_letter', 'transcript', 'degree_certificate',
    'grade_12_certificate', 'nrc_national_id', 'other'
  )),
  title text not null,
  storage_path text not null,
  mime_type text not null,
  byte_size integer not null check (byte_size > 0 and byte_size <= 10485760),
  checksum_sha256 text,
  uploaded_at timestamptz not null default now()
);

create index idx_candidate_documents_user on public.candidate_documents (user_id, document_type);

create table public.application_workspaces (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  programme_id uuid not null references public.programmes(id) on delete cascade,
  simulation_run_id uuid references public.simulation_runs(id) on delete set null,
  ai_policy_snapshot text not null check (ai_policy_snapshot in ('allowed', 'feedback_only', 'strictly_prohibited')),
  completeness_pct numeric(5,2) not null default 0,
  updated_at timestamptz not null default now(),
  unique (user_id, programme_id)
);

create table public.application_drafts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.application_workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  draft_type text not null check (draft_type in ('cover_letter', 'personal_statement', 'essay')),
  version integer not null default 1,
  content_text text not null default '',
  word_count integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_application_drafts_workspace on public.application_drafts (workspace_id, version desc);

create table public.integrity_attestations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.application_workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  policy_version text not null default '1.0',
  statement_text text not null,
  accepted_at timestamptz not null default now(),
  ip_hash text
);

-- -----------------------------------------------------------------------------
-- 6. Assessments — Aptitude, Psychometric & Technical (4 tables)
-- -----------------------------------------------------------------------------
create table public.assessment_banks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null check (category in ('aptitude', 'psychometric_sjt', 'technical', 'essay')),
  domain text not null,
  discipline_track_id uuid references public.discipline_tracks(id) on delete set null,
  programme_id uuid references public.programmes(id) on delete set null,
  difficulty_tier text not null default 'graduate' check (difficulty_tier in ('foundation', 'graduate', 'competitive')),
  time_limit_seconds integer not null default 1800,
  target_pace_seconds_per_item integer not null default 60,
  is_standalone_enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.assessment_items (
  id uuid primary key default gen_random_uuid(),
  bank_id uuid not null references public.assessment_banks(id) on delete cascade,
  item_type text not null check (item_type in ('mcq', 'sjt_best_worst', 'short_response', 'essay_prompt')),
  prompt text not null,
  stimulus_json jsonb not null default '{}'::jsonb,
  options_json jsonb not null default '[]'::jsonb,
  scoring_key_json jsonb not null default '{}'::jsonb,
  explanation text not null default '',
  competency_tags text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_assessment_items_bank on public.assessment_items (bank_id);

-- Safe view excluding answer keys & explanations (security_invoker = true)
create or replace view public.assessment_items_safe
with (security_invoker = true)
as
select id, bank_id, item_type, prompt, stimulus_json, options_json, competency_tags, is_active
from public.assessment_items
where is_active = true;

create table public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  bank_id uuid not null references public.assessment_banks(id) on delete restrict,
  simulation_stage_run_id uuid references public.simulation_stage_runs(id) on delete set null,
  status text not null default 'in_progress' check (status in ('in_progress', 'submitted', 'expired')),
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  submitted_at timestamptz,
  raw_score numeric(7,2),
  max_score numeric(7,2),
  accuracy_pct numeric(5,2),
  avg_seconds_per_item numeric(7,2)
);

create index idx_assessment_attempts_user on public.assessment_attempts (user_id, started_at desc);

create table public.assessment_responses (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.assessment_attempts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  item_id uuid not null references public.assessment_items(id) on delete restrict,
  response_json jsonb not null default '{}'::jsonb,
  is_correct boolean,
  score numeric(7,2),
  elapsed_seconds integer not null default 0,
  answered_at timestamptz not null default now(),
  unique (attempt_id, item_id)
);

create index idx_assessment_responses_attempt_item on public.assessment_responses (attempt_id, item_id);

-- -----------------------------------------------------------------------------
-- 7. Virtual Interviews (3 tables — grounded in attached CV & Cover Letter)
-- -----------------------------------------------------------------------------
create table public.interview_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  programme_id uuid references public.programmes(id) on delete set null,
  discipline_track_id uuid references public.discipline_tracks(id) on delete set null,
  simulation_stage_run_id uuid references public.simulation_stage_runs(id) on delete set null,
  mode text not null check (mode in ('screening', 'technical', 'panel', 'final', 'statement_defence')),
  difficulty_level text not null default 'graduate' check (difficulty_level in ('foundation', 'graduate', 'competitive')),
  personas_json jsonb not null default '[]'::jsonb,
  attached_cv_doc_id uuid references public.candidate_documents(id) on delete set null,
  attached_cover_letter_doc_id uuid references public.candidate_documents(id) on delete set null,
  cv_context_text text,
  cover_letter_context_text text,
  source_draft_id uuid references public.application_drafts(id) on delete set null,
  extracted_claims_json jsonb not null default '[]'::jsonb,
  ai_provider_mode text not null default 'fallback' check (ai_provider_mode in ('gateway', 'fallback')),
  status text not null default 'active' check (status in ('active', 'completed', 'abandoned')),
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create index idx_interview_sessions_user on public.interview_sessions (user_id, started_at desc);

create table public.interview_turns (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.interview_sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  turn_index integer not null,
  speaker_role text not null check (speaker_role in ('interviewer', 'candidate', 'system')),
  persona_name text,
  content_text text not null,
  claim_ref_id text,
  latency_ms integer,
  created_at timestamptz not null default now(),
  unique (session_id, turn_index)
);

create table public.interview_evaluations (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references public.interview_sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  overall_score numeric(5,2) not null,
  axis_scores_json jsonb not null default '{}'::jsonb,
  evidence_quotes_json jsonb not null default '[]'::jsonb,
  strengths_json jsonb not null default '[]'::jsonb,
  weaknesses_json jsonb not null default '[]'::jsonb,
  evaluator_mode text not null check (evaluator_mode in ('gateway', 'fallback')),
  model_id text,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 8. Readiness & Owner Admin Audit (3 tables)
-- -----------------------------------------------------------------------------
create table public.readiness_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  scope text not null check (scope in ('global', 'programme', 'discipline')),
  programme_id uuid references public.programmes(id) on delete set null,
  discipline_track_id uuid references public.discipline_tracks(id) on delete set null,
  cri_score numeric(5,2) not null,
  readiness_band text not null,
  coverage_pct numeric(5,2) not null default 0,
  pillar_scores_json jsonb not null default '{}'::jsonb,
  computed_at timestamptz not null default now()
);

create index idx_readiness_snapshots_user on public.readiness_snapshots (user_id, computed_at desc);

create table public.improvement_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  snapshot_id uuid not null references public.readiness_snapshots(id) on delete cascade,
  horizon text not null check (horizon in ('7_day', '30_day')),
  actions_json jsonb not null default '[]'::jsonb,
  completion_pct numeric(5,2) not null default 0,
  created_at timestamptz not null default now()
);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.profiles(id) on delete set null,
  event_type text not null,
  entity_type text not null,
  entity_id uuid,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index idx_audit_events_created on public.audit_events (created_at desc);

-- =============================================================================
-- ROW LEVEL SECURITY (Enabled on all 27 public tables)
-- =============================================================================
alter table public.discipline_tracks enable row level security;
alter table public.profiles enable row level security;
alter table public.learning_modules enable row level security;
alter table public.learning_lessons enable row level security;
alter table public.learning_progress enable row level security;
alter table public.organisations enable row level security;
alter table public.programmes enable row level security;
alter table public.programme_stages enable row level security;
alter table public.programme_requirements enable row level security;
alter table public.programme_sources enable row level security;
alter table public.simulation_templates enable row level security;
alter table public.simulation_runs enable row level security;
alter table public.simulation_stage_runs enable row level security;
alter table public.candidate_documents enable row level security;
alter table public.application_workspaces enable row level security;
alter table public.application_drafts enable row level security;
alter table public.integrity_attestations enable row level security;
alter table public.assessment_banks enable row level security;
alter table public.assessment_items enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.assessment_responses enable row level security;
alter table public.interview_sessions enable row level security;
alter table public.interview_turns enable row level security;
alter table public.interview_evaluations enable row level security;
alter table public.readiness_snapshots enable row level security;
alter table public.improvement_plans enable row level security;
alter table public.audit_events enable row level security;

-- Helper inline predicate for owner admin checks (never uses user_metadata)
-- Note: checked directly in policies via profiles.role = 'admin'

-- Public read-only catalogue tables
create policy "public_read_discipline_tracks" on public.discipline_tracks for select to anon, authenticated using (is_active = true);
create policy "public_read_learning_modules" on public.learning_modules for select to anon, authenticated using (true);
create policy "public_read_learning_lessons" on public.learning_lessons for select to anon, authenticated using (true);
create policy "public_read_organisations" on public.organisations for select to anon, authenticated using (true);
create policy "public_read_programmes" on public.programmes for select to anon, authenticated using (true);
create policy "public_read_programme_stages" on public.programme_stages for select to anon, authenticated using (true);
create policy "public_read_programme_requirements" on public.programme_requirements for select to anon, authenticated using (true);
create policy "public_read_programme_sources" on public.programme_sources for select to anon, authenticated using (true);
create policy "public_read_simulation_templates" on public.simulation_templates for select to anon, authenticated using (is_active = true);
create policy "public_read_assessment_banks" on public.assessment_banks for select to anon, authenticated using (true);

-- Owner admin management on catalogue & answer keys
create policy "admin_manage_discipline_tracks" on public.discipline_tracks for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy "admin_manage_learning_modules" on public.learning_modules for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy "admin_manage_learning_lessons" on public.learning_lessons for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy "admin_manage_organisations" on public.organisations for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy "admin_manage_programmes" on public.programmes for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy "admin_manage_programme_stages" on public.programme_stages for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy "admin_manage_programme_requirements" on public.programme_requirements for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy "admin_manage_programme_sources" on public.programme_sources for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy "admin_manage_simulation_templates" on public.simulation_templates for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy "admin_manage_assessment_banks" on public.assessment_banks for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy "admin_manage_assessment_items" on public.assessment_items for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
create policy "admin_read_audit_events" on public.audit_events for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

-- Candidate profile policies
create policy "profiles_select_own" on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Candidate-owned rows (SELECT / INSERT / UPDATE / DELETE)
create policy "learning_progress_own_select" on public.learning_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "learning_progress_own_insert" on public.learning_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "learning_progress_own_update" on public.learning_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "simulation_runs_own_select" on public.simulation_runs for select to authenticated using ((select auth.uid()) = user_id);
create policy "simulation_runs_own_insert" on public.simulation_runs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "simulation_runs_own_update" on public.simulation_runs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "simulation_stage_runs_own_select" on public.simulation_stage_runs for select to authenticated using ((select auth.uid()) = user_id);
create policy "simulation_stage_runs_own_insert" on public.simulation_stage_runs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "simulation_stage_runs_own_update" on public.simulation_stage_runs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "candidate_documents_own_select" on public.candidate_documents for select to authenticated using ((select auth.uid()) = user_id);
create policy "candidate_documents_own_insert" on public.candidate_documents for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "candidate_documents_own_update" on public.candidate_documents for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "candidate_documents_own_delete" on public.candidate_documents for delete to authenticated using ((select auth.uid()) = user_id);

create policy "application_workspaces_own_select" on public.application_workspaces for select to authenticated using ((select auth.uid()) = user_id);
create policy "application_workspaces_own_insert" on public.application_workspaces for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "application_workspaces_own_update" on public.application_workspaces for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "application_drafts_own_select" on public.application_drafts for select to authenticated using ((select auth.uid()) = user_id);
create policy "application_drafts_own_insert" on public.application_drafts for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "application_drafts_own_update" on public.application_drafts for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "integrity_attestations_own_select" on public.integrity_attestations for select to authenticated using ((select auth.uid()) = user_id);
create policy "integrity_attestations_own_insert" on public.integrity_attestations for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "assessment_attempts_own_select" on public.assessment_attempts for select to authenticated using ((select auth.uid()) = user_id);
create policy "assessment_attempts_own_insert" on public.assessment_attempts for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "assessment_attempts_own_update" on public.assessment_attempts for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "assessment_responses_own_select" on public.assessment_responses for select to authenticated using ((select auth.uid()) = user_id);
create policy "assessment_responses_own_insert" on public.assessment_responses for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "assessment_responses_own_update" on public.assessment_responses for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "interview_sessions_own_select" on public.interview_sessions for select to authenticated using ((select auth.uid()) = user_id);
create policy "interview_sessions_own_insert" on public.interview_sessions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "interview_sessions_own_update" on public.interview_sessions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "interview_turns_own_select" on public.interview_turns for select to authenticated using ((select auth.uid()) = user_id);
create policy "interview_turns_own_insert" on public.interview_turns for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "interview_evaluations_own_select" on public.interview_evaluations for select to authenticated using ((select auth.uid()) = user_id);

create policy "readiness_snapshots_own_select" on public.readiness_snapshots for select to authenticated using ((select auth.uid()) = user_id);
create policy "improvement_plans_own_select" on public.improvement_plans for select to authenticated using ((select auth.uid()) = user_id);
create policy "improvement_plans_own_update" on public.improvement_plans for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Private Storage bucket for candidate documents (CV, cover letter, NRC, transcripts)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'candidate-documents',
  'candidate-documents',
  false,
  10485760,
  array['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/png', 'image/jpeg']
)
on conflict (id) do nothing;

-- Folder-prefix RLS on storage.objects (SELECT + INSERT + UPDATE + DELETE for upsert support)
create policy "candidate_docs_storage_select" on storage.objects for select to authenticated
  using (bucket_id = 'candidate-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "candidate_docs_storage_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'candidate-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "candidate_docs_storage_update" on storage.objects for update to authenticated
  using (bucket_id = 'candidate-documents' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'candidate-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "candidate_docs_storage_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'candidate-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
