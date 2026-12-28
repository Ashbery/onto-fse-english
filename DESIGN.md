# DESIGN.md — Onto FSE Bilingual Interactive Field Guide (v2.0)

> Grounded in: `impeccable` (`mode-read`, `layout`, `craft-floor`), `frontend-design`, `refactoring-ui`, `better-layout`, `better-typography`, `teach-me-everything`, `study-guide`, `adhd-design-expert`, `ui-ux-pro-max`, `mobile-ux-optimizer`, and `pwa-expert`.

## 1. Visual World & Anti-Slop Commitments
- **Identity:** Editorial Semiconductor Field Guide (inspired by `teach-me-everything` Field Guide + `study-guide` calm emerald-paper notes).
- **Refuse:** SaaS card-kit walls (no 40 identical cards stacked on one endless page), generic Claude terracotta cream (`#F4F1EA`/`#D97757`), emoji icons, thick left-border stripes, gradient text, or unlabeled controls.
- **3 Reader Looks (saved per user profile):**
  - `field` (**書卷青綠**, default): Ground `#F6F9F7`, Surface `#FFFFFF`, Ink `#142622`, Secondary `#4A615B`, Primary Accent `#0D6E6E`, Warm Accent `#B45309`, Danger `#B91C1C`.
  - `paper` (**暖紙筆記**): Ground `#FAF7F0`, Surface `#FFFFFF`, Ink `#1A222A`, Primary Accent `#1D4E7A`.
  - `night` (**深色夜讀**): Ground `#0E151B`, Surface `#16202A`, Ink `#E6EEF5`, Secondary `#9DB0C2`, Primary Accent `#4FD1C5`, Warm Accent `#F4B350`.

## 2. Typography Scale (`better-typography` + `refactoring-ui`)
- **Display / Chapter Headings:** `Newsreader` + `Noto Sans TC`, tight leading `1.22`, `-0.02em`, `text-wrap: balance`.
- **Body & Bilingual Reading:** `IBM Plex Sans` + `Noto Sans TC`, `1rem`–`1.15rem`, unitless leading `1.65`, `max-width: 66ch`, `text-wrap: pretty`.
- **Tabular Data / Timers / Torque Specs:** `IBM Plex Mono`, `font-variant-numeric: tabular-nums`.
- **Mobile Inputs:** `1rem` (16px minimum to prevent iOS Safari zoom).

## 3. Spatial & Information Architecture (`better-layout` + `adhd-design-expert` + `ui-ux-pro-max`)
- **No giant single-page text dump:** Clean **Home Cover & Topic Directory** → Focused **Dedicated Chapter Pages** with **One-at-a-Time Stepper** (plus 1-tap Overview toggle) and `← 上一章 / 下一章 →` book footer.
- **Browser Back History:** Hash routing (`#/home`, `#/lesson/onto`, `#/lesson/vocab/0`, etc.) so Android back & iPhone swipe-back work natively.
- **Responsive Dual Shell:**
  - Mobile (`< 920px`): Slim sticky bar (`scroll-padding-block-start: 110px`), 4-tab bottom thumb nav (`min-height: 52px`, `safe-area-inset-bottom`).
  - Desktop/Tablet (`≥ 920px`): Fixed left Book TOC sidebar + centered 66ch reading column.
- **Multi-User & Device Profiles + Bookmarks:**
  - Device auto-detected (`iPhone / iPad / Android / Windows / Mac`).
  - Multiple independent user profiles per device; every profile isolates its own `lastRead` resume pointer, `bookmarks[]`, `look`, `scaffold`, `speed`, `srs`, `mistakes`, `doneSteps`, and `customSlots`.
- **Visual Clarity:** Clean inline geometric SVG concept diagrams (Onto 4-Station Map, Lego Formula, Q07 Optical Troubleshooting Flow, Q11 Yield vs Misjudgment Split, SOP 4-Box Scanner Blueprint) + `In one line` lead + `In plain words` dashed callout.
