# Shared Supabase project

One Supabase project holds the tables of several apps. To keep them apart:

- **Prefix everything** in `public` with the app's name: tables, views, enums, functions, indexes, sequences. Zonepass uses `passmark_`, its former name. Policies on `storage.objects` and new storage buckets need the prefix too.
- **Turn on row level security** for every table. All apps share the same public API key.
- **Sign-ins are shared.** One person has one account across every app, so "signed in" does not mean "belongs to this app". Policies must check the app's own table (for Zonepass: `passmark_vendor_profiles`, `passmark_admins`, `passmark_printers`, `passmark_guards`).
- **Do not run `supabase db push` or `supabase db reset --linked`.** The migration history is shared, so it will not match any one repo, and a reset would delete every app's data. Apply each new migration file on its own, in the SQL editor or through the Supabase connector.

All migrations up to `20261228020000` are applied to the live project. `20261229000000_separate_organizers.sql` is **not applied yet**, and the current code needs it.
