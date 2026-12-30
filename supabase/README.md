# Ready or Not — Supabase Setup

All **27 normalized tables**, RLS policies, private Storage bucket (`candidate-documents`), 7 discipline tracks, 15 visual learning lessons, and 14 Zambian graduate programmes are ready under `supabase/migrations/`.

## Connect a Dedicated Supabase Project (When a Free Plan Slot Opens)

1. Create a new Supabase Free Plan project named **`ready-or-not`** in region **`eu-west-1`** (keep existing projects untouched).
2. Run migrations in order via Supabase SQL Editor or Supabase CLI (`supabase db push`):
   - `001_core_schema_and_rls.sql`
   - `002_seed_disciplines_and_learning.sql`
   - `003_seed_zambia_programmes.sql`
3. Add these environment variables locally (`.env.local`) and in Vercel Project Settings (`Chikoma's projects / ready-or-not`):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(Server-only, Sensitive)*
4. Promote your owner email to `admin`:
   ```sql
   update public.profiles set role = 'admin' where id = (
     select id from auth.users where email = 'you@example.com' limit 1
   );
   ```
5. Redeploy Vercel — the app automatically detects Supabase and switches seamlessly from Preview Fallback Mode to live Supabase Auth + Postgres 17!
