-- =============================================================================
-- Ready or Not — Migration 003: Seed 14 Zambian Employers, Programmes,
-- Stages, Requirements, Sources & Simulation Templates
-- =============================================================================

insert into public.organisations (slug, name, sector, country_code, website_url, logo_initials, brand_color, is_featured)
values
  ('access-bank-zambia', 'Access Bank Zambia', 'Banking', 'ZM', 'https://zambia.accessbankplc.com', 'AB', '#1E3A8A', true),
  ('idc-zambia', 'Industrial Development Corporation (IDC)', 'Investment & DFI', 'ZM', 'https://www.idc.co.zm', 'ID', '#14532D', true),
  ('kobold-metals-zambia', 'KoBold Metals Zambia', 'Mining & AI', 'ZM', 'https://job-boards.greenhouse.io/zambold', 'KM', '#9A3412', true),
  ('stanbic-bank-zambia', 'Stanbic Bank Zambia', 'Banking', 'ZM', 'https://www.stanbicbank.co.zm', 'SB', '#0033A1', false),
  ('fnb-zambia', 'FNB Zambia', 'Banking & Fintech', 'ZM', 'https://www.fnbzambia.co.zm', 'FN', '#0F766E', false),
  ('zanaco', 'Zanaco', 'Banking', 'ZM', 'https://www.zanaco.co.zm', 'ZN', '#B91C1C', false),
  ('bancabc-zambia', 'BancABC Zambia', 'Banking', 'ZM', 'https://www.bancabc.co.zm', 'BC', '#1D4ED8', false),
  ('mtn-zambia', 'MTN Zambia', 'Telecoms & Tech', 'ZM', 'https://www.mtn.zm', 'MT', '#A16207', false),
  ('airtel-zambia', 'Airtel Zambia', 'Telecoms & Tech', 'ZM', 'https://www.airtel.co.zm', 'AT', '#DC2626', false),
  ('pwc-zambia', 'PwC Zambia', 'Audit & Advisory', 'ZM', 'https://www.pwc.com/zm', 'PW', '#C2410C', false),
  ('deloitte-zambia', 'Deloitte Zambia', 'Audit & Consulting', 'ZM', 'https://www.deloitte.com/za/en/about/offices/zambia.html', 'DL', '#3F6212', false),
  ('ey-zambia', 'EY Zambia', 'Audit & Consulting', 'ZM', 'https://www.ey.com/en_zm', 'EY', '#334155', false),
  ('zesco', 'ZESCO Limited', 'Energy & Utilities', 'ZM', 'https://www.zesco.co.zm', 'ZE', '#047857', false),
  ('zambian-breweries', 'Zambian Breweries (AB InBev)', 'FMCG & Supply Chain', 'ZM', 'https://www.zambianbreweriesplc.com', 'ZB', '#7F1D1D', false)
on conflict (slug) do update set
  name = excluded.name,
  sector = excluded.sector,
  website_url = excluded.website_url;

insert into public.programmes (
  organisation_id, slug, title, programme_type, summary, eligible_discipline_slugs,
  status, ai_writing_policy, ai_policy_notes, funnel_metrics, eligibility_rules,
  is_featured, is_flagship, last_verified_at
)
select o.id, p.slug, p.title, p.programme_type, p.summary, p.disciplines,
       p.status, p.ai_policy, p.ai_notes, p.funnel::jsonb, p.rules::jsonb,
       p.is_featured, p.is_flagship, now()
from (values
  ('access-bank-zambia', 'access-bank-zambia-eltp', 'Entry Level Training Programme (ELTP)', 'entry_level',
   'Eight-stage graduate banking pipeline featuring written tests, open day interactive activities, psychometrics, essay writing, panel interview, and Head of HR final interview.',
   array['banking-finance','business-admin','economics','marketing','information-technology','software-engineering'],
   'evergreen', 'feedback_only',
   'Practice essays and written communication using coaching feedback only so your voice remains authentic for the live test and panel.',
   '{}',
   '{"min_degree":"Bachelor''s Degree","max_graduation_gap_years":3,"country":"Zambia"}',
   true, true),
  ('idc-zambia', 'idc-2027-junior-analyst', '2027 Junior Analyst Graduate Trainee Programme', 'graduate_trainee',
   'High-selectivity development finance trainee programme requiring CV, cover letter, academic qualifications, and NRC followed by aptitude, psychometric, and multi-round interviews.',
   array['economics','banking-finance','business-admin','information-technology','software-engineering'],
   'open', 'feedback_only',
   'Use coaching feedback to sharpen structure and quantitative precision while authoring your own cover letter and motivation responses.',
   '{"year":2025,"stages":[{"label":"Applicants","count":500,"suffix":"+"},{"label":"Aptitude Shortlist","count":136},{"label":"Screening Interviews","count":50},{"label":"Final Interviews","count":20},{"label":"Selected","count":10}]}',
   '{"min_degree":"Bachelor''s Degree (Credit or better preferred)","required_id":"NRC","country":"Zambia"}',
   true, true),
  ('kobold-metals-zambia', 'kobold-metals-2027-internship', '2027 Graduate Internship Programme', 'internship',
   'Mining and AI exploration internship requiring transcripts, degree completion confirmation, Grade 12 certificate, a 1,000-word personal statement, and oral defence of your claims.',
   array['mining-geology-ai','software-engineering','information-technology','economics'],
   'open', 'strictly_prohibited',
   'KoBold Metals explicitly prohibits generative AI from formulating, drafting, or refining the personal statement. Ready or Not disables AI drafting here and provides rubric prompts, originality attestation, and oral defence practice.',
   '{}',
   '{"min_degree":"Final-year or recent graduate","max_statement_words":1000,"required_certs":["Transcripts","Degree/Completion Letter","Grade 12 Certificate"]}',
   true, true),
  ('stanbic-bank-zambia', 'stanbic-bank-graduate-trainee', 'Graduate Trainee Programme', 'graduate_trainee',
   'Structured rotational banking trainee pathway covering corporate, retail, risk, digital engineering, and client coverage with strong emphasis on numerical agility.',
   array['banking-finance','business-admin','economics','information-technology','software-engineering','marketing'],
   'evergreen', 'allowed', 'Practice mode simulates typical South African/Zambian Tier-1 bank assessment stages.', '{}',
   '{"min_degree":"Bachelor''s Degree","country":"Zambia"}', false, false),
  ('fnb-zambia', 'fnb-zambia-graduate-development', 'Graduate Development Programme', 'graduate_trainee',
   'Innovation-led banking graduate programme spanning digital product, software, data, risk, commercial banking, and marketing.',
   array['software-engineering','information-technology','banking-finance','marketing','business-admin','economics'],
   'evergreen', 'allowed', 'Focus on problem-solving, customer empathy, and digital innovation in financial services.', '{}',
   '{"min_degree":"Bachelor''s Degree","country":"Zambia"}', false, false),
  ('zanaco', 'zanaco-graduate-trainee', 'Graduate Trainee Programme', 'graduate_trainee',
   'Zambia''s leading commercial bank pathway cultivating graduates across retail, corporate, digital banking, credit risk, and finance.',
   array['banking-finance','business-admin','economics','marketing','information-technology'],
   'evergreen', 'allowed', 'Emphasise Zambian SME growth, customer service excellence, and banking ethics.', '{}',
   '{"min_degree":"Bachelor''s Degree","country":"Zambia"}', false, false),
  ('bancabc-zambia', 'bancabc-graduate-trainee', 'Graduate Trainee Programme', 'graduate_trainee',
   'Regional banking trainee programme targeting analytical graduates in credit, operations, treasury, digital, and commercial roles.',
   array['banking-finance','economics','business-admin','information-technology'],
   'evergreen', 'allowed', 'Strong focus on credit judgement, accuracy under pressure, and customer focus.', '{}',
   '{"min_degree":"Bachelor''s Degree","country":"Zambia"}', false, false),
  ('mtn-zambia', 'mtn-zambia-graduate-development', 'Graduate Development Programme', 'graduate_trainee',
   'Fast-paced telecoms and digital services programme across software engineering, IT/networks, fintech (MoMo), marketing, and commercial strategy.',
   array['software-engineering','information-technology','marketing','business-admin','economics'],
   'evergreen', 'allowed', 'Highlight digital product intuition, agility, and customer-centric execution.', '{}',
   '{"min_degree":"Bachelor''s Degree","country":"Zambia"}', false, false),
  ('airtel-zambia', 'airtel-zambia-graduate-trainee', 'Graduate Trainee Programme', 'graduate_trainee',
   'Telecoms graduate track combining technical network/IT excellence with commercial marketing, distribution, and mobile money operations.',
   array['information-technology','software-engineering','marketing','business-admin','mining-geology-ai'],
   'evergreen', 'allowed', 'Prepare for numerical reasoning, commercial cases, and operational leadership questions.', '{}',
   '{"min_degree":"Bachelor''s Degree","country":"Zambia"}', false, false),
  ('pwc-zambia', 'pwc-zambia-graduate-associate', 'Graduate Associate Programme', 'entry_level',
   'Professional services intake across Assurance, Tax, Deals/Advisory, and Risk/Technology consulting with structured case and partner interviews.',
   array['banking-finance','economics','business-admin','information-technology','software-engineering'],
   'evergreen', 'feedback_only', 'Professional services assess independent analytical writing and ethical judgement.', '{}',
   '{"min_degree":"Bachelor''s Degree","country":"Zambia"}', false, false),
  ('deloitte-zambia', 'deloitte-zambia-graduate-recruitment', 'Graduate Recruitment Programme', 'graduate_trainee',
   'Multidisciplinary graduate pathway spanning Audit & Assurance, Risk Advisory, Tax, Strategy, and Technology Consulting.',
   array['banking-finance','business-admin','economics','information-technology','software-engineering'],
   'evergreen', 'feedback_only', 'Expect timed numerical/verbal assessments plus structured case discussion.', '{}',
   '{"min_degree":"Bachelor''s Degree","country":"Zambia"}', false, false),
  ('ey-zambia', 'ey-zambia-graduate-programme', 'Graduate Programme', 'graduate_trainee',
   'Global assurance, tax, strategy, and technology consulting track designed around critical thinking, ethics, and data fluency.',
   array['banking-finance','economics','business-admin','information-technology','software-engineering'],
   'evergreen', 'feedback_only', 'Focus on structured communication and evidence-based reasoning.', '{}',
   '{"min_degree":"Bachelor''s Degree","country":"Zambia"}', false, false),
  ('zesco', 'zesco-graduate-trainee', 'Graduate Engineer & Management Trainee Programme', 'graduate_trainee',
   'National power utility trainee pathway spanning electrical/mechanical engineering, IT systems, finance, economics, and commercial operations.',
   array['mining-geology-ai','information-technology','software-engineering','economics','banking-finance','business-admin'],
   'evergreen', 'allowed', 'Prepare for technical fundamentals, safety-first judgement, and public-infrastructure context.', '{}',
   '{"min_degree":"Bachelor''s Degree","country":"Zambia"}', false, false),
  ('zambian-breweries', 'zambian-breweries-gmt', 'Global Management Trainee (GMT) Programme', 'graduate_trainee',
   'High-ownership AB InBev leadership track rotating across Commercial/Marketing, Supply Chain, Logistics, People, and Finance.',
   array['business-admin','marketing','economics','banking-finance','information-technology'],
   'evergreen', 'allowed', 'Prepare for case studies, business simulations, commercial KPIs, and panel interviews.', '{}',
   '{"min_degree":"Bachelor''s Degree","country":"Zambia"}', false, false)
) as p(org_slug, slug, title, programme_type, summary, disciplines, status, ai_policy, ai_notes, funnel, rules, is_featured, is_flagship)
join public.organisations o on o.slug = p.org_slug
on conflict (slug) do update set
  title = excluded.title,
  summary = excluded.summary,
  eligible_discipline_slugs = excluded.eligible_discipline_slugs,
  ai_writing_policy = excluded.ai_writing_policy,
  ai_policy_notes = excluded.ai_policy_notes,
  funnel_metrics = excluded.funnel_metrics,
  is_flagship = excluded.is_flagship,
  updated_at = now();

-- Flagship Stages (Access Bank ELTP, IDC 2027, KoBold 2027)
insert into public.programme_stages (programme_id, stage_order, stage_type, title, description, duration_minutes, pass_benchmark_pct)
select pr.id, s.stage_order, s.stage_type, s.title, s.description, s.duration_minutes, s.pass_benchmark_pct
from (values
  ('access-bank-zambia-eltp', 1, 'application', 'Online Application', 'Submit profile, academic credentials, and supporting documents.', 20, 100),
  ('access-bank-zambia-eltp', 2, 'written_test', 'Written Test', 'Numerical, verbal, and banking awareness timed assessment.', 30, 70),
  ('access-bank-zambia-eltp', 3, 'open_day', 'Open Day Interactive Activities', 'Teamwork, leadership, and customer-service group scenario SJTs.', 20, 70),
  ('access-bank-zambia-eltp', 4, 'psychometric', 'Psychometric Assessment', 'Integrity, compliance, resilience, and workplace trait profile.', 15, 70),
  ('access-bank-zambia-eltp', 5, 'essay', 'Essay Writing', 'Timed banking, economy, or ethics essay (400-600 words).', 30, 75),
  ('access-bank-zambia-eltp', 6, 'panel_interview', 'Panel Interview', 'Multi-persona AI panel: HR Lead, Branch Ops, and Risk Manager.', 15, 75),
  ('access-bank-zambia-eltp', 7, 'final_interview', 'Final Interview (Head of HR)', 'Executive alignment, career motivation, and composure check.', 10, 80),
  ('access-bank-zambia-eltp', 8, 'offer', 'Training School Readiness Review', 'Consolidated ELTP readiness dossier and action plan.', 5, 80),

  ('idc-2027-junior-analyst', 1, 'application', 'Online Application & Document Check', 'CV, cover letter, academic qualifications, and NRC verified.', 20, 100),
  ('idc-2027-junior-analyst', 2, 'aptitude', 'Aptitude Testing', 'High-selectivity numerical, verbal, and logical tests calibrated to IDC 2025 shortlist (~27%).', 35, 75),
  ('idc-2027-junior-analyst', 3, 'psychometric', 'Psychometric Assessments', 'Public-sector governance, fiduciary duty, and objectivity SJTs.', 15, 72),
  ('idc-2027-junior-analyst', 4, 'screening_interview', 'Screening Interview', 'Structured HR and Investment Analyst screening (top ~10% benchmark).', 12, 75),
  ('idc-2027-junior-analyst', 5, 'final_interview', 'Final Interview', 'Investment committee case, sector reasoning, and motivation defence.', 18, 80),
  ('idc-2027-junior-analyst', 6, 'offer', 'Selection Readiness Review', 'Compare performance against the 500 -> 136 -> 50 -> 20 -> 10 funnel.', 5, 82),

  ('kobold-metals-2027-internship', 1, 'application', 'Document Readiness', 'CV, academic transcripts, degree/completion confirmation, and Grade 12 certificate.', 15, 100),
  ('kobold-metals-2027-internship', 2, 'essay', 'Personal Statement (AI-Locked)', 'Write <=1,000 words yourself with zero generative AI assistance + originality attestation.', 45, 75),
  ('kobold-metals-2027-internship', 3, 'technical', 'Technical & Problem-Solving Assessment', 'Quantitative reasoning, geological/data uncertainty, and AI limitations.', 30, 70),
  ('kobold-metals-2027-internship', 4, 'statement_defence', 'Oral Personal Statement Defence', 'Adversarial AI interviewer probes claims extracted directly from your statement.', 20, 80),
  ('kobold-metals-2027-internship', 5, 'offer', 'Internship Readiness Review', 'Claim-by-claim defence audit and targeted improvement plan.', 5, 80)
) as s(prog_slug, stage_order, stage_type, title, description, duration_minutes, pass_benchmark_pct)
join public.programmes pr on pr.slug = s.prog_slug
on conflict (programme_id, stage_order) do update set
  title = excluded.title,
  description = excluded.description;

-- Official Researched Sources
insert into public.programme_sources (programme_id, source_title, source_url, source_type)
select pr.id, src.title, src.url, src.source_type
from (values
  ('access-bank-zambia-eltp', 'Access Bank Zambia Recruitment Process', 'https://zambia.accessbankplc.com/careersold/recruitment-process', 'recruitment_guide'),
  ('idc-2027-junior-analyst', '2027 IDC Graduate Trainee Programme — Junior Analyst', 'https://www.idc.co.zm/jobs/2027-idc-graduate-trainee-program-junior-analyst/', 'official_advert'),
  ('idc-2027-junior-analyst', 'IDC 2025 Graduate Trainee Recruitment Account', 'https://www.idc.co.zm/idc-graduate-trainee-programme-a-commitment-towards-human-capital-development-in-zambia/', 'annual_account'),
  ('kobold-metals-2027-internship', 'KoBold Metals Zambia 2027 Graduate Internship Advert', 'https://job-boards.greenhouse.io/zambold/jobs/4766528005', 'official_advert')
) as src(prog_slug, title, url, source_type)
join public.programmes pr on pr.slug = src.prog_slug;

-- Seed Simulation Templates (14 company simulations + 7 discipline journeys)
insert into public.simulation_templates (template_kind, programme_id, slug, title, difficulty_level, estimated_minutes)
select 'company_programme', pr.id, pr.slug || '-sim', pr.title || ' Simulation',
       case when pr.is_flagship then 'competitive' else 'graduate' end,
       case when pr.slug = 'access-bank-zambia-eltp' then 125 when pr.slug = 'idc-2027-junior-analyst' then 105 when pr.slug = 'kobold-metals-2027-internship' then 115 else 90 end
from public.programmes pr
on conflict (slug) do nothing;

insert into public.simulation_templates (template_kind, discipline_track_id, slug, title, difficulty_level, estimated_minutes, stage_blueprint_json)
select 'discipline_journey', dt.id, dt.slug || '-journey', dt.name || ' Career Readiness Journey', 'graduate', 110, dt.recommended_stage_plan_json
from public.discipline_tracks dt
on conflict (slug) do nothing;
