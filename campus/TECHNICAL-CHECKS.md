# Campus technical cleanup / Abnahme

- CSS: 2 byte-identical ordinary top-level repeated rules removed (86 characters). Later identical rule retained. No new override layer, no added !important, no layout redesign. Full visual equivalence has not been browser-tested; nonidentical cascade layers are retained.
- Performance: student attendance loaded in parallel with the initial authorized snapshot. Existing data filters and fail-soft handling retained. No dependency upgrade.
- JavaScript: unused dashboardHeading removed; report CSV uses the correct teacher identity even after reassignment.
- PWA: manifest scope and start URL checked; existing original-logo SVG icons checked; network-only worker checked. Owner confirmed installation on their own device. iOS and additional Android/desktop environments not independently verified. No private offline storage.
- GitHub/Cloudflare: only Campus and its existing Supabase setup affected. Keep backup and older branches. Pages is the established target; do not delete or disable Workers without account-level confirmation of its usage. No Cloudflare configuration changes made.
- Supabase: five existing migrations documented in order; no migration reapplied, no data changed. Prior 25 SQL authorization tests passed. Leaked password protection warning remains an account-level setting.
- Regression: run `node campus/tests/regression.cjs` from repository root. Tests executed in a JS harness with in-memory file and assertion adapters; no physical-device or end-to-end browser test. Browser acceptance still requires login as each role at 360/390/768/1280/1920 px, calendar imports and PWA installation on additional platforms.
