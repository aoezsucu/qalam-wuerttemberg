# Qalam UI/UX Stage 2 — implementation candidate and verification

Base: ui-foundation-stage1, 3fea9f9882ce9e979ea9c7d6b75be3836d4fedff. Implementation head before this report: e091c585d4aa9ceb9903fbbf267d524e28ef64d8. No merge or deployment requested. All commits use [CF-Pages-Skip] [skip ci]. main and qalam-campus-dev were verified unchanged; stage 1 remains the rollback point.

## Implementation
- Campus styles rebuilt around actual render-class inventory, rather than adding an override layer. Shared buttons, status indicators, labels, focus, forms, cards, recordings, tables, dialogs, login and navigation.
- Desktop left sidebar retained; below 1024px an in-flow disclosure menu releases the full content width. Existing role-authorized links retained; bottom nav remains hidden. Escape closes disclosure and selection returns focus to page heading.
- Desktop tables use fixed column layout; mobile tables become labeled row cards. Mobile hero date, compact statistics, preview tools and file control sizing refined after fixture review.
- Public website and Islamic guide styles rebuilt for editorial layout, shared typography, compact sections, reading comfort and touch controls. Decorative duplicate elements hidden; original content, CMS, artwork and assets retained. Guide Arabic Naskh and print styling preserved. Guide prayer table adjusted to fit mobile.
- Campus presentation changes only: disclosure/reset and focus, duplicate materials heading, preview status attributes, column header scope, user select labels and user-grid class. Public app.js change is navigation breakpoint only.
- Compared Campus JavaScript to stage 1: after reversing the enumerated presentation edits, the source is byte-for-byte identical. JavaScript syntax checked. No database or Supabase migration files changed.

## Browser verification — representative local fixtures, NOT full application
Chromium 144.0.7559.96. Direct Cloudflare Pages and raw GitHub access failed DNS in the execution environment. Connector source was inspected; relevant CSS rules and representative DOM were manually transcribed into local fixtures. These are not the complete repository application, real render functions, or authenticated sessions. Images use illustrative placeholders. Results do not certify every actual page.

Widths: 360, 390, 768, 1024, 1440, 1920 px. At each width: 12 representative Campus views plus login and sample dialog; public home, legal and guide fixtures. Final fixture metrics:

| Width | Campus page/table overflow | Public/legal/guide page overflow | Form font | Single-line control height | Guide table client/scroll |
|---|---|---|---|---|---|
|360|0/0 px|0/0/0 px|16 px|44 px|326/326|
|390|0/0 px|0/0/0 px|16 px|44 px|356/356|
|768|0/0 px|0/0/0 px|16 px|44 px|726/726|
|1024|0/0 px|0/0/0 px|14 px|40 px|958/958|
|1440|0/0 px|0/0/0 px|14 px|40 px|1098/1098|
|1920|0/0 px|0/0/0 px|14 px|40 px|1098/1098|

Sample checkbox 18 px, UI button 14 px/600, Campus headings 28 px at 360/390 and 32 px at >=768. Public/guide primary buttons computed white text on #125b6c. CDP identified actual locally installed Inter-Bold for sample headings at 390; isCustomFont=false, so this is not a test of served WOFF2 assets. Four-row textarea height about 116.4 mobile / 103.6 desktop. 

Initial fixture screenshots exposed broken date words, cramped statistic labels and excessive file-control height; corrected and retested. Guide initially had internal table scroll; fixed and retested. Screenshots from the earlier repository audit were consulted, but no matched baseline-versus-final full application screenshot comparison was completed.

## Remaining acceptance gates
- Run the actual complete branch locally or in an authorized preview; verify loaded CSS and WOFF2 bytes and actual font coverage including German/Turkish/Arabic.
- Test real student, teacher and admin accounts, all actual pages, links, menus, role preview, empty/error/loading states, forms, uploads/downloads and permission enforcement. No live RLS, login or write-flow regression test completed.
- Matched before/after screenshots at all six widths; manual typography/spacing/contrast/keyboard review, Safari/Firefox/physical device/print tests.
- No production readiness claim. Do not merge or publish without explicit approval and final acceptance.
