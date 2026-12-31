# Database

Run the files in `migrations/` in order, in the Supabase SQL editor or with `supabase db push`.

| File | What it adds |
| --- | --- |
| `001_core_schema_and_rls.sql` | Tables, access rules, private file storage |
| `002_seed_disciplines_and_learning.sql` | Seven fields and 15 lessons |
| `003_seed_zambia_programmes.sql` | 14 employers |
| `004_seed_assessment_banks.sql` | The list of tests |
| `005_practice_and_applications.sql` | Practice results, application plans, readable CV text |
| `006_allow_text_documents.sql` | Lets people save pasted text as a document |

Without 005 the app still works, but practice results and application plans stay on the person's device, even when they are signed in.

## Settings

Set these in `.env.local` and in Vercel:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

In Supabase, under Authentication, URL Configuration, set the Site URL to the address of the site and allow `https://your-site/auth/callback**`. Without this, the links in confirmation and password emails go to the wrong place.

## Email

Supabase's own email service only writes to members of your Supabase team, two messages an hour. So for now, "Confirm email" is off: people can sign up at once, addresses are not checked, and forgotten passwords cannot be reset.

To fix that:

1. Connect an email provider under Authentication, Emails, SMTP Settings. [How to do it](https://supabase.com/docs/guides/auth/auth-smtp).
2. Set `NEXT_PUBLIC_EMAIL_READY=1` in Vercel and deploy again. Password reset then works.
3. Turn "Confirm email" back on under Authentication, Sign In / Providers.

## Make yourself the admin

Sign up in the app, then run this in the SQL editor (it needs 005):

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```
