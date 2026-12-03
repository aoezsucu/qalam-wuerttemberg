# Qalam UI foundation — stage 1

Base: `f1a081bb042d12a651cd8ec078c6f6265871119b`. Rollback: `backup-pre-ui-foundation` (`b5933ed721c1adc23d6e8c4aa846bd596bfb83a3`, identical Git tree). This branch is not production and no merge or deployment is requested.

## Inventory and root causes

Reviewed all three stylesheets, all five actual HTML entry points (home, guide, legal notice, privacy, Campus), the public CMS render functions and Campus render functions for student, teacher, admin and read-only previews. Campus views include login/registration, overview, upcoming, archive, modules, teacher workspace, lesson management, materials, user management, reports and all four dialogs. The existing `docs/component-audit-v3.md` provides earlier Chromium measurements with example data, not evidence of this revision.

Three independently evolved palettes, typography and control systems; public site used font weights 580–950, guide used system-ui and Campus used local Inter. Repeated responsive and legacy rules with unequal specificity caused inconsistent appearance. No HTML inline style attributes or JS style assignments were found in the inspected entry points/render scripts. Existing hidden, print and reduced-motion behavior is intentionally retained.

## Foundation

- Shared `design-system.css` owns local Inter font faces, type scale, 400/600/700 weights, palette, spacing, radii, shadows, icon and control tokens, and responsive form sizing. The three existing stylesheets import it. No CDN or dependency added. Arabic content retains locally hosted Qalam Naskh.
- Petrol #125b6c, dark #0e4b59, focus #166e7d, ink #172e3b, muted #52666e, soft #e5f1f3, surface white and page #f4f6f7. Status colors have semantic tokens. The existing dark Campus hero gradient is retained.
- Editorial display/section headings use shared responsive sizes; cards use 20px, UI text 14px, reading text 16px, supporting labels 12px. Compact navigation remains intentionally smaller where existing layout requires it. Common 8px control and 12px card radii, restrained shadows, 4px spacing scale. Structural offsets and decorative artwork are not indiscriminately rounded.
- Existing declarations were edited in place, not via a final override layer. Exact repeated declarations within the same selector and conditional scope were removed conservatively; fallback declarations and uncertain cross-selector interactions were retained. CSS was reformatted to one rule per line for maintainability. Existing aliases were migrated to shared tokens except the scoped Campus page title.
- HTML, JS, JSON, assets, Supabase migrations and all authorization/data paths are not changed. No new layout or component functionality.

## Static audit

| File | Before characters | After characters | Changed declaration operations | Removed declarations | Empty rule bodies removed | !important before/after |
|---|---:|---:|---:|---:|---:|---:|
| styles.css | 35711 | 45989 | 594 | 92 | 4 | 10/10 |
| guide.css | 6219 | 8521 | 106 | 5 | 0 | 0/0 |
| campus/campus.css | 72527 | 81251 | 822 | 233 | 29 | 16/16 |

The counts are source transformation counts, not browser test results. All referenced CSS variables resolve to a declared token or the existing scoped control-size variable. Existing `!important` used for hidden and layout semantics is not indiscriminately deleted. No new important declarations.

## Acceptance limits / stage 2

Actual authenticated role screens, full rendered font fallbacks, browser computed styles, color contrast across every component state, keyboard interaction, layout/overflow at 390/768/1440, Safari/Firefox, physical devices, print, and data/auth regression have NOT been tested on this revision. The working environment cannot resolve the Pages hostname (curl DNS error). The source is not an approved visual release. Stage 2 should inspect every role/view and public route against real screenshots, remove remaining proven dead rules only after computed-style and interaction comparisons, check accessible contrast and mobile text wrapping, then review the result. No production merge or manual deploy.

## Follow-up source cleanup

Removed earlier visual properties superseded by later declarations in the same selector and conditional scope; kept different-specificity and layout rules for browser validation. Removed never-displayed bottom-navigation presentation rules (the existing `#mobile-nav` hidden guard, left rail, HTML and JS remain). The public contact caption selectors now have matching specificity without `!important`; obsolete module top-border decoration was removed. Corrected dark login copy, dark hero focus contrast, restored 4px checkbox corners, standardized icon tokens, and neutralized legacy blue decorative rings. Guide steps use the standard control height. Hero actions now follow the responsive control height.

- `styles.css`: 43 additional superseded declarations removed; 7 rule bodies emptied; 4 remaining important declarations.
- `guide.css`: 0 additional superseded declarations removed; 0 rule bodies emptied; 0 remaining important declarations.
- `campus/campus.css`: 109 additional superseded declarations removed; 26 rule bodies emptied; 12 remaining important declarations.

Palette contrast calculations (WCAG relative luminance, static token pairs only, not a component audit):

| Pair | Ratio |
|---|---:|
| primary on surface | 7.67:1 |
| muted on paper | 5.56:1 |
| warning on warning-soft | 5.61:1 |
| success on success-soft | 6.22:1 |
| danger on danger-soft | 6.67:1 |
| control border on surface | 3.56:1 |
| white on gradient endpoint | 5.90:1 |
| muted on gradient endpoint | 5.07:1 |
| white focus on gradient endpoint | 5.90:1 |

The first table documents the initial pass; these follow-up counts are additional. Actual rendering and page-level compliance remain unverified. CSS character count can grow because descriptive shared token references replace short literals and the formerly minified rules are readable. The goal is less contradictory source, not a claim of smaller network transfer.
