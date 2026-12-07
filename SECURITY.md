# Security notes

- The browser only uses `VITE_SUPABASE_ANON_KEY`. Never put a Supabase secret or service role key in this app.
- Public tribute reads are limited to rows where `approved = true` by the database policy.
- Public tribute inserts always write `approved = false`; approval stays a family-side action.
- Form values are length limited, normalized, and rendered through Preact's escaped text output.
- The form includes a honeypot and minimum completion time check. These reduce casual spam but are not a substitute for server-side rate limiting.
- The production page includes a Content Security Policy. If another external asset is added, update the policy deliberately.
- For a public launch, add Supabase rate limits or an Edge Function for tribute and candle writes, plus bot detection if abuse appears.
