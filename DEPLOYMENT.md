# Deployment

This app is a static Preact/Vite site. Cloudflare Pages can host the frontend while Supabase continues to provide database access and Realtime.

## Cloudflare Pages settings

- Connect the Git repository to Cloudflare Pages.
- Build command: `npm run build`
- Build output directory: `dist`
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as build environment variables.
- Do not add a Supabase service-role or secret key to the frontend environment.
- Run `supabase/schema.sql` in the Supabase SQL Editor before using lights, tributes, and live updates. The script enables Realtime for `candles` and `tributes`.
- To approve a tribute, open **Table Editor → `tributes`**, locate the pending row (`approved = false`), and set `approved` to `true`. Realtime should then publish its safe approved fields to open site pages. Rejecting a tribute means leaving it unapproved; its attached generic light stays anonymous.
- Verify the deployed site can read approved tributes, insert a generic light, and receive an approval update while the page stays open.

Vite’s hash-based book and gallery routes work on the static host without server-side route rewrites. A custom domain is optional and may have a separate registrar cost.
