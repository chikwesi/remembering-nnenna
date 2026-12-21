# Memorial Site Build Spec and Implementation Prompt

## Purpose

Create a respectful, complete memorial website for **Mrs Nnenna Ugwuji Akani Uwa (née Nina Alichi)**. The experience should let family and friends learn about her and the funeral programme, light a star in her memory, share an optional message, and read approved tributes in a book.

Use the visual and interaction ideas in the Vagalumes reference as inspiration: a quiet, nearly black night sky; sparse glowing points of light; restrained typography; a sense of depth; and lights that represent real memories. Do not reproduce its branding, exact composition, copy, or assets. The memorial should feel personal to Nnenna and her family.

## Instructions for the implementing agent

Before changing code:

1. Inspect the current repository, `AGENTS.md` guidance, package scripts, and existing uncommitted changes. Preserve user work and avoid overwriting unrelated changes.
2. Review the existing Preact components, `src/styles.css`, Supabase client and schema, and current tribute book behavior. Reuse and improve the current architecture where it fits; do not assume the app is a blank project.
3. Verify funeral facts against the supplied memorial flyer and existing project content. Do not invent biographical or service details, family contacts, quotes, or endorsements.
4. Keep the app lightweight. Prefer the existing Preact + Vite setup. Add GSAP and any WebGL support only when needed, and explain their role in the change. Avoid bringing in a large 3D engine for a star field that can be drawn efficiently with WebGL.
5. Implement in small, reviewable components and preserve graceful behavior when Supabase is not configured.

## Product structure

There are two primary experiences, linked by clear navigation:

### Page 1: Memorial landing page

A full-width, responsive, sectional page. Scrolling reveals sections with calm GSAP motion and modest parallax. The star field is a fixed or smoothly continuous visual layer behind the page, not a control that changes routes or turns book pages.

Suggested sections:

1. **Header/navigation** — memorial identity and clear links to the memorial sections and tribute book. Keep it compact and legible over the dark scene.
2. **Hero** — Nnenna’s name and a short, dignified introduction. Show her portrait if the supplied image is available and approved for use. Include a concise service-date cue and a prominent “Light a star” action. Keep the text readable over the visual background.
3. **A life remembered / tribute invitation** — explain that each star represents a light shared in her memory. Invite visitors to add a name and/or a short memory.
4. **Memorial sky** — a WebGL star field where each public star corresponds to a submitted memorial light. Sparse stars should be distributed across the available canvas, with warm gold as the dominant color and a small amount of cool white/blue variation. A click or tap opens a detail card for that light. On desktop, hover may preview the card; on touch devices, tapping must work. A user can choose anonymous display. If a message is supplied, it must be approved before it is shown publicly. Provide a persistent total count even if only a bounded number of star sprites are rendered at once.
5. **Funeral programme** — present the verified service facts below as a clear, accessible schedule, including dates, times, locations, and service details.
6. **Open the tribute book** — a clear call to action to read approved tributes in the second experience.
7. **Share the memorial** — let visitors invite family and friends with a shareable link. Keep the existing WhatsApp sharing behavior, and offer the device’s native share sheet where supported plus a copy-link fallback.
8. **Footer** — family attribution only when supported by the supplied content, plus navigation and the share action.

The family’s first moderation workflow is the Supabase Dashboard/Table Editor: review pending tribute rows and change their approval status there. Do not build an admin app, Telegram approval bot, or submission alert integration in this phase. Keep the schema and access policies compatible with adding a protected admin interface or bot later.

The exact final section ordering can follow the existing component structure if it improves the flow, but the service information and both tribute actions must be easy to find.

### Page 2: Tribute book

Retain the existing tribute reader and its page-turn design as the basis for this experience. Apply the same night-sky visual language, but confine decorative stars to the book’s outer borders or surrounding frame so they do not obscure text, page controls, or page-turn animation.

- Keep approved tributes readable as individual pages with a clear author/anonymous label and date where available.
- Add a compact search control to the tribute-book page. Search only publicly approved tribute text and display-safe author/relationship fields; update the visible book results as the query changes. Provide a clear/reset action and a kind, useful no-results state. Search must work in both book and continuous layouts, be labeled for screen readers, and never expose pending content.
- Preserve the existing single-page and two-page layouts where supported, and the continuous-scroll mode if already present.
- In book mode, only explicit controls, keyboard actions, or tapping the page-edge affordances may turn pages. Scrolling the document must never turn a page.
- Include accessible previous/next controls, page position, a return path to the memorial, and a useful empty state when no tributes are approved.
- Include a share action for the tribute book that shares its stable public URL. Do not put pending or private tribute content in share text or preview metadata.
- Ensure the star frame stays decorative and does not capture pointer or keyboard input intended for the book.

## Memorial content: verified facts

Use these details from the family flyer, subject to checking the source asset in the repository:

- **Name:** Mrs Nnenna Ugwuji Akani Uwa
- **Also named:** née Nina Alichi
- **Age:** 61 years
- **Date of passing shown on the flyer:** 7 November 2026
- **Friday 1 January 2027:** Wake keep at Ndi Agwu Uwa Compound, Amangwu, Amogudu, Abiriba.
- **Saturday 2 January 2027:**
  - 10:00 am — Body leaves Cynco Mortuary, Abiriba, for her husband’s compound.
  - 12:00 pm — Funeral service by the Presbyterian Church of Nigeria at Ndi Agwu Uwa Compound, Amangwu, Amogudu, Abiriba.
  - 1:30 pm — Interment follows.

Do not add contact names or numbers unless they are present in a supplied source. Use the correct local date/time presentation and do not silently change spellings or locations. Keep copy warm, concise, and respectful.

## Light-a-star interaction

Keep the default action immediate, with the written tribute clearly optional:

1. The primary **Light a star** action immediately creates one nameless, message-free public light. Do not require a form, confirmation dialog, account, or multiple clicks for this action.
2. After lighting, offer a secondary **Add a tribute (optional)** disclosure or accordion. Keep it closed by default and visually subordinate to the light action.
3. The optional form collects a tribute message and an optional display name, with an explicit anonymous choice or clear anonymous default. Explain that written tributes are reviewed before appearing publicly.
4. Before sending a written tribute, show a compact review step so the visitor can verify or edit the name and message. This must not delay or undo the already-lit generic star.
5. After submission, keep the name and message private until approval. The already-public generic light must not reveal which star is associated with the pending tribute.
6. When approved, associate the approved name/message with that visitor’s existing light and reveal the details from it. If rejected, keep the generic light nameless and message-free; never reveal the rejected name or text.
7. Anonymous tributes remain anonymous in every public response, including Realtime handling. Provide loading, offline/unconfigured, validation, submission failure, and success states. Do not lose form content on a recoverable submission error.

Limit the number of rendered sprites for performance, not the number of stored lights. The total count must reflect all persisted lights. If stars are paged or sampled for rendering, make that behavior stable and ensure new lights can still become visible. Avoid an arbitrary hard cap on memorial participation.

## Validation rules

Apply validation in the browser for immediate feedback and enforce the same rules at the trusted database/API boundary. Client validation alone is not a security boundary.

### Immediate light

- Lighting requires no name, message, account, or form fields.
- Accept one tap as one light. Disable or guard the action while that request is in flight to prevent accidental double taps from creating duplicate lights; do not impose a permanent per-person or per-device limit.
- On a network failure, show a retry action and do not claim the light was saved. Make retries idempotent where practical so a timeout does not silently create multiple lights.
- Store a server-generated timestamp and identifier. Do not trust client-supplied approval state, timestamp, or public star position.

### Optional tribute

- Trim leading and trailing whitespace from the name and message before validation and storage.
- Display name is optional. If provided, require 1–80 Unicode characters after trimming. Reject control characters; allow ordinary letters, spaces, punctuation, and non-Latin scripts. Empty name means anonymous.
- Message is required once the visitor submits the optional tribute form; require 2–1,200 Unicode characters after trimming. Preserve intentional line breaks, reject control characters other than line breaks and tabs, and render as escaped plain text (never raw HTML).
- Reject a message consisting only of whitespace. Clearly show remaining character limits and field-level errors; associate errors with fields for assistive technology.
- A submitted tribute must be created with pending approval by default. The public client cannot set or change approval state.
- Validate the relationship field only if retained in the UI: optional, trimmed, and at most 80 Unicode characters. Do not ask for unnecessary personal information.
- Require an explicit confirmation/review of the trimmed display name and message before submission. Allow editing or canceling without losing the already-created generic light.
- Use a honeypot and a minimum completion time as low-friction spam signals, but do not treat them as sufficient protection. Add proportionate server-side rate limiting or abuse controls without relying on a device ID or blocking legitimate people who share a device.
- Return safe, actionable errors without echoing untrusted text into HTML. Preserve the visitor’s draft after recoverable network or server errors.

## Visual direction

- Base palette: near-black charcoal, warm ivory text, muted gray labels, warm gold lights, and limited cool blue/white accents.
- Star field: sparse and atmospheric, with varied but controlled brightness, small halos, subtle twinkle, and occasional very faint connecting glints only if they remain calm. Avoid dense clusters, uniform grids, giant ellipses, or flame graphics.
- Use restrained editorial typography: a readable serif for memorial names and reflective copy; a clean sans or monospaced face for compact labels and navigation. Avoid excessive uppercase tracking on small screens.
- Use generous whitespace and strong contrast. Decorative grain, gradients, and glow must not reduce legibility.
- Keep motion slow and quiet. Avoid sudden movement, excessive zoom, scroll hijacking, autoplay sound, or motion that competes with the memorial text.
- The first page should feel like one continuous memorial landscape across its sections, while section content remains structured and navigable.

## Animation and rendering requirements

- Use GSAP for selected section entrances, small parallax depth shifts, and the light-arrival response. Use ScrollTrigger only where it improves the experience; do not pin long sections in ways that trap or destabilize scrolling.
- Use a single efficient WebGL canvas for the first-page star field if the existing canvas field can be extended. Keep canvas rendering independent from form and content rendering.
- Handle device-pixel ratio conservatively, resize correctly, pause or reduce work when the page is hidden, and clean up animation frames, observers, and GSAP contexts in Preact effects.
- Respect `prefers-reduced-motion`: disable parallax and long transitions while retaining a static star field and all interactions.
- If WebGL is unavailable or context creation fails, show a CSS/canvas fallback with a small number of static or gently animated lights. The page and all actions must remain usable.
- Provide a mobile layout with no hover-only content. Scale or reduce the visual field rather than forcing horizontal scrolling.

## Suggested component boundaries

Adapt these to the existing component tree rather than duplicating working components:

- `SiteHeader` or existing `Header` — navigation and page links.
- `MemorialHero` / existing `Hero` — identity, portrait, opening copy, primary action.
- `MemorialSections` / existing `Story` — contextual story and invitation.
- `MemorialSky` — canvas host, total count, star interaction, accessible detail panel.
- `LightForm` — name/anonymous choice, optional message, review step, submission states.
- `ServiceProgramme` / existing `ServiceDetails` — verified schedule.
- `TributeBookLink` — entry point to reader.
- Existing `TributeReader` — book layout and navigation.
- Shared data modules for public reads and submissions; keep database logic out of visual components.

Keep each component focused. Avoid turning `App` into a large collection of rendering and database logic.

## Data model and Supabase security

First inspect the live schema represented in `supabase/schema.sql` and the existing app queries. The current app has `tributes` and `candles`; the star experience needs optional identity and message moderation. Choose one coherent data model and migrate safely:

- Model the immediate light and optional written tribute so a public generic light can exist while its associated name/message stays private and pending. Approval reveals the approved details for that existing light without adding a duplicate star or incrementing the light count again.
- Avoid creating a second independent “star count” that can drift from candle or tribute totals. Define clearly whether the new count replaces or maps to the current candle count, and preserve historical counts/approved tributes during migration.
- Do not expose the name or message of a pending tribute to public clients. Its generic light is already public, but clients must not be able to infer which light has a pending tribute. Public queries should return generic lights and only approved display-safe tribute details. Anonymous display must remain anonymous even if a name was privately supplied.
- Enforce the validation rules above with database constraints and/or a trusted write function as appropriate. Public browser writes must never be allowed to set an approval flag to true or update moderation state. Family members approve/reject rows in the Supabase Dashboard for the initial release; dashboard credentials stay private and no service-role key ships to the browser.
- Enable RLS, define narrow select/insert policies, validate lengths and state combinations with database constraints, and grant only required privileges. Ensure public users cannot update or delete entries.
- Add indexes for approval and creation ordering. Consider a server-side rate limit or Edge Function for abuse protection; a client honeypot alone is not a security control.
- Do not enforce one tribute per browser or device. Shared phones and computers can belong to multiple family members, while browser/device identifiers are unreliable and add privacy concerns. Allow multiple submissions and use moderation plus proportionate server-side abuse controls instead.
- Keep Supabase URL and publishable/anon key in the documented environment variables. Handle missing configuration clearly without crashing or presenting fake successful shared writes.
- Make schema changes repeatable and document migration/backfill steps. Test that public reads cannot return pending message content and that anonymous records do not reveal identity.
- Add `tributes` to the Supabase Realtime publication in an idempotent migration. The public site subscribes to safe table changes and refreshes only data permitted by RLS; approval in the Dashboard should make the newly approved tribute appear on open pages without exposing pending rows.

## Accessibility and responsive behavior

- All navigation and actions must work with keyboard and touch.
- Give the canvas an accessible description and expose stars as a usable list/detail interaction or provide an equivalent accessible list of public lights. Do not make canvas pixels the only way to access a tribute.
- Provide visible focus, semantic headings, labeled fields, validation announcements, and dialog focus management for the review step and star detail panel.
- Ensure contrast is sufficient and text remains readable at zoom. Do not communicate anonymous, pending, or success state by color alone.
- At narrow widths, stack content naturally, keep service details scannable, and keep form controls comfortably tappable. Prevent layout shifts when fonts, images, or the canvas load.
- Sharing actions must have clear labels and confirmation feedback when a link is copied. Encode share text and URLs safely, and make the share link usable even when the native share API is unavailable.

## Acceptance criteria

The implementation is complete when all of the following are true:

1. The landing page is a full-width, responsive memorial with clear, distinct sections and all verified burial information.
2. The star field is present across the first-page experience, visually calm and sparse, and each interactive public light can reveal its approved display name or “Anonymous” and its approved message when one exists.
3. One tap creates a nameless, message-free light immediately; adding a tribute is optional and does not block the basic action. The shared light count is not capped by the render limit.
4. Tribute names and messages remain private until approval. Approval reveals the approved details on the already-existing light without duplicating it; rejection leaves that light nameless and message-free. Multiple visitors can submit from one device without device fingerprinting.
5. The browser and trusted storage boundary enforce the documented validation rules; invalid or spammy submissions do not become public, and client input is rendered safely as plain text.
6. Family members can approve or reject pending tributes in the Supabase Dashboard. Approval updates open public pages through Supabase Realtime; pending names/messages never leak to public clients.
7. The landing page uses GSAP and WebGL purposefully, has reduced-motion and WebGL fallback behavior, and never hijacks ordinary scrolling.
8. The tribute book retains its existing reading and page-turn behavior, has stars only around its borders, and page turns are controlled explicitly rather than by document scrolling.
9. Visitors can search approved book tributes by author or text, clear the search, and receive a useful empty state when nothing matches.
10. Visitors can share a public memorial or book link through WhatsApp, the native share sheet, or copy-link fallback, with no private or pending content included.
11. The site works on keyboard, touch, and mobile layouts, including star detail access without hover.
12. Existing Supabase-backed tributes and candle counts are preserved or migrated deliberately, with no duplicate or silently reset totals.
13. No email alert or Telegram approval bot is required for this phase; pending submissions are reviewed manually in Supabase.
14. Empty, loading, network failure, and missing-environment states are understandable and do not falsely claim that a shared light or tribute was saved.
15. The final change includes updated setup/schema documentation as needed, and the formatter and production build complete successfully.

## Verification checklist for implementation

When this spec is used to implement the site, verify the following manually and with the project’s existing scripts:

- Inspect the changed files and confirm existing user changes remain intact.
- Run the formatter check and production build.
- Check the hero, every landing section, the star detail interaction, form review/submission, and book on desktop and a narrow mobile viewport.
- Confirm scrolling never turns book pages; controls, keyboard, and edge taps do.
- Confirm reduced-motion mode and a WebGL-disabled/fallback path remain usable.
- Confirm a new light updates the total, rendering stays bounded, and multiple lights are distributed across the scene.
- Confirm named and anonymous lights, message moderation, and the public/private Supabase policies behave as specified.
- Check each validation boundary: whitespace-only and over-limit values, allowed Unicode and line breaks, control characters, repeated taps/retries, and pending versus approved visibility.
- Confirm a family approval in Supabase Realtime updates an already-open public page.
- Confirm event names, spellings, dates, and locations against the supplied flyer.

## Build request to reuse

> Read `MEMORIAL_SITE_BUILD_SPEC.md` and inspect the existing repository before implementation. Build the two linked memorial experiences described here: a full-width sectional landing page with a calm WebGL star sky, purposeful GSAP scroll and light-arrival motion, verified funeral programme, and an immediate one-tap nameless light with an optional expandable tribute form. A written tribute must pass the documented client and server validation, remain private until family approval in the Supabase Dashboard, then reveal its approved display name/message on the same existing star. Use Supabase Realtime so approved entries appear on already-open pages. Add searchable approved tributes to the existing page-flip book and retain WhatsApp/native/copy-link sharing. Reuse the current Preact/Vite/Supabase architecture and components where appropriate. Preserve existing user changes and historical tribute/candle data. Make the Supabase schema and RLS safe by default, keep the shared count unlimited while bounding only rendered effects, support reduced motion and WebGL fallback, and ensure touch, keyboard, and mobile access. Do not add email alerts or a Telegram approval bot in this phase. Do not invent memorial or event details. Implement incrementally, then report the files changed, security/data migration decisions, and the results of the formatter/build and the verification checklist.
