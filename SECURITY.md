# Security notes

- The browser uses the public `VITE_SUPABASE_PUBLISHABLE_KEY` (or legacy `VITE_SUPABASE_ANON_KEY` fallback). Never put a Supabase secret or service role key in this app.
- Public tribute reads are limited to rows where `approved = true` by the database policy.
- Public tribute inserts always write `approved = false`; the site does not expose a public approval endpoint. For this release, family members review pending rows in Supabase's Table Editor and set `approved` to `true` to publish them.
- Anonymous tribute names are stored as `null`, and the database rejects an anonymous row that includes a name. Public rendering also uses an explicit anonymous label.
- A public generic light is inserted first. A written tribute is linked to that light and remains hidden by RLS until approval; the one-per-light index prevents accidental duplicate attachments.
- Form values are trimmed, length limited, checked for control characters, and rendered through Preact's escaped text output. The database constraints remain the authoritative backstop for key lengths and anonymous state.
- The form includes a honeypot and minimum completion time check. These reduce casual spam but are not a substitute for server-side rate limiting.
- The `tributes` and `candles` tables are included in the `supabase_realtime` publication. Public pages refetch rows through their RLS-filtered query after realtime changes.
- Run `supabase/schema.sql` in the Supabase SQL Editor when applying schema updates. Confirm Realtime is enabled for both tables in the publication; no browser service-role key is needed.
- The production page includes a Content Security Policy. If another external asset is added, update the policy deliberately.
- For a public launch, add Supabase rate limits or an Edge Function for tribute and candle writes, plus bot detection if abuse appears.
