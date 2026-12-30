-- =============================================================================
-- Ready or Not — Migration 004: Candidate INSERT RLS Policies & Assessment Banks
-- =============================================================================

-- Allow RLS-enforced server routes (using authenticated user JWT) to insert
-- evaluations, readiness snapshots, improvement plans, audit events, and lazy profiles.
create policy "profiles_insert_own_candidate" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id and role = 'candidate');

create policy "interview_evaluations_own_insert" on public.interview_evaluations
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "readiness_snapshots_own_insert" on public.readiness_snapshots
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "improvement_plans_own_insert" on public.improvement_plans
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "audit_events_own_insert" on public.audit_events
  for insert to authenticated
  with check ((select auth.uid()) = actor_user_id);

-- Seed core standalone & company-linked Assessment Banks
insert into public.assessment_banks (
  slug, title, category, domain, discipline_track_id, programme_id,
  difficulty_tier, time_limit_seconds, target_pace_seconds_per_item, is_standalone_enabled
)
select
  b.slug, b.title, b.category, b.domain, dt.id, pr.id,
  b.difficulty_tier, b.time_limit_seconds, b.target_pace_seconds_per_item, true
from (values
  ('aptitude-numerical', 'Numerical Reasoning (IDC / Banking Bar)', 'aptitude', 'numerical', null, 'idc-2027-junior-analyst', 'competitive', 600, 90),
  ('aptitude-verbal', 'Verbal & Critical Comprehension', 'aptitude', 'verbal', null, null, 'graduate', 480, 80),
  ('aptitude-logical', 'Logical & Deductive Reasoning', 'aptitude', 'logical', null, null, 'graduate', 480, 80),
  ('sjt-banking-compliance', 'Banking Compliance & Open Day SJT', 'psychometric_sjt', 'sjt', 'banking-finance', 'access-bank-zambia-eltp', 'graduate', 600, 120),
  ('sjt-investment-ethics', 'Fiduciary Duty & Investment Ethics SJT', 'psychometric_sjt', 'sjt', 'economics', 'idc-2027-junior-analyst', 'competitive', 600, 120),
  ('sjt-workplace-engineering', 'Workplace Ownership & Safety SJT', 'psychometric_sjt', 'sjt', 'mining-geology-ai', 'kobold-metals-2027-internship', 'graduate', 600, 120),
  ('tech-business-admin', 'Business Administration Technical Case', 'technical', 'business_admin', 'business-admin', null, 'graduate', 600, 120),
  ('tech-information-technology', 'Information Technology (IT) Technical Track', 'technical', 'it', 'information-technology', null, 'graduate', 600, 120),
  ('tech-software-engineering', 'Software Engineering Technical Track', 'technical', 'software_engineering', 'software-engineering', null, 'graduate', 720, 140),
  ('tech-marketing', 'Marketing & Growth Technical Track', 'technical', 'marketing', 'marketing', null, 'graduate', 600, 120),
  ('tech-economics', 'Economics & Policy Technical Track', 'technical', 'economics', 'economics', null, 'graduate', 600, 120),
  ('tech-banking-finance', 'Banking & Finance Technical Track', 'technical', 'banking_finance', 'banking-finance', null, 'graduate', 600, 120),
  ('tech-mining-geology-ai', 'Mining, Geology & AI Technical Track', 'technical', 'mining_ai', 'mining-geology-ai', 'kobold-metals-2027-internship', 'competitive', 720, 140),
  ('essay-access-bank-eltp', 'Access Bank ELTP Timed Essay Practice', 'essay', 'essay', 'banking-finance', 'access-bank-zambia-eltp', 'graduate', 1800, 1800)
) as b(slug, title, category, domain, track_slug, prog_slug, difficulty_tier, time_limit_seconds, target_pace_seconds_per_item)
left join public.discipline_tracks dt on dt.slug = b.track_slug
left join public.programmes pr on pr.slug = b.prog_slug
on conflict (slug) do update set
  title = excluded.title,
  category = excluded.category,
  time_limit_seconds = excluded.time_limit_seconds;

-- Seed representative SQL assessment items so admin item bank queries return live rows
insert into public.assessment_items (
  bank_id, item_type, prompt, options_json, scoring_key_json, explanation, competency_tags
)
select ab.id, i.item_type, i.prompt, i.options_json::jsonb, i.scoring_key_json::jsonb, i.explanation, i.tags
from (values
  ('aptitude-numerical', 'mcq',
   'In 2025, 500 applicants applied to a graduate programme and 136 were shortlisted for aptitude testing. What percentage reached the aptitude stage?',
   '["22.4%","25.0%","27.2%","31.6%"]',
   '{"correctIndex":2}',
   '136 / 500 = 0.272 = 27.2%.',
   array['numerical','percentages']),
  ('tech-software-engineering', 'mcq',
   'Which HTTP status code should an API return when a signed-in candidate tries to update another user''s private draft?',
   '["400 Bad Request","401 Unauthorized","403 Forbidden","409 Conflict"]',
   '{"correctIndex":2}',
   '403 Forbidden signals authenticated identity without authorization for that resource.',
   array['rest','security']),
  ('tech-marketing', 'mcq',
   'A campaign spends ZMW 40,000 and acquires 200 new customers who each generate ZMW 150 monthly gross margin for 6 months. What is the LTV:CAC ratio?',
   '["2.0:1","3.5:1","4.5:1","6.0:1"]',
   '{"correctIndex":2}',
   'CAC = 40,000/200 = ZMW 200. LTV = 150 × 6 = ZMW 900. LTV:CAC = 900/200 = 4.5:1.',
   array['marketing','unit-economics']),
  ('tech-economics', 'mcq',
   'If Zambia experiences a sharp copper price drop reducing FX inflows, which immediate pressure is most likely on inflation?',
   '["Deflation from stronger kwacha","Imported inflation via kwacha depreciation","Zero effect on fuel prices","Immediate drop in food prices"]',
   '{"correctIndex":1}',
   'Lower copper FX inflows tend to weaken the kwacha, raising local costs of imported fuel and goods.',
   array['macro','zambia']),
  ('tech-mining-geology-ai', 'mcq',
   'Why should spatial block cross-validation replace random row splits on drill-hole assay datasets?',
   '["It runs faster","Random splits leak nearby correlated samples into test data","It removes all outliers","It eliminates the need to drill"]',
   '{"correctIndex":1}',
   'Adjacent drill holes are spatially correlated; block holdouts test genuine generalisation to new ground.',
   array['ml-validation','data-leakage'])
) as i(bank_slug, item_type, prompt, options_json, scoring_key_json, explanation, tags)
join public.assessment_banks ab on ab.slug = i.bank_slug;
