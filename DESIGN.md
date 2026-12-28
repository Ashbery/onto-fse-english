# DESIGN.md — 半導體設備 FSE 英文實戰手冊 (v3.0)

> Grounded in: `impeccable` (`mode-read`, `layout`, `craft-floor`), `frontend-design`, `refactoring-ui`, `better-layout`, `better-typography`, `teach-me-everything`, `study-guide`, `adhd-design-expert`, `ui-ux-pro-max`, `mobile-ux-optimizer`, and `pwa-expert`.

## 1. Visual World & Anti-Slop Commitments
- **Identity:** Editorial Semiconductor Field Guide (inspired by `teach-me-everything` Field Guide + `study-guide` calm emerald-paper notes) — industry-generalized across Semiconductor Inspection, Metrology, Lithography, Process & Automation FSE roles (referencing Onto, KLA, ASML, AMAT, Lam, TEL, Camtek as examples).
- **Refuse:** SaaS card-kit walls (no 40 identical cards stacked on one endless page), generic terracotta cream, emoji UI icons, thick left-border stripes, gradient text, or unlabeled controls.
- **3 Reader Looks (saved independently per user profile):**
  - `field` (**書卷青綠**, default): Ground `#F6F9F7`, Surface `#FFFFFF`, Ink `#142622`, Secondary `#4A615B`, Primary Accent `#0D6E6E`, Warm Accent `#9A4D09`, Danger `#B42318`.
  - `paper` (**暖紙筆記**): Ground `#FAF7F0`, Surface `#FFFFFF`, Ink `#19222B`, Primary Accent `#1D4E7A`.
  - `night` (**深色夜讀**): Ground `#0E151B`, Surface `#151F29`, Ink `#E6EEF5`, Secondary `#9FB2C4`, Primary Accent `#4FD1C5`, Warm Accent `#F4B350`.

## 2. Typography Scale (`better-typography` + `refactoring-ui`)
- **Display / Chapter Headings:** `Newsreader` + `Noto Sans TC`, tight leading `1.24`, `-0.02em`, `text-wrap: balance`.
- **Body & Bilingual Reading:** `IBM Plex Sans` + `Noto Sans TC`, `1rem`–`1.15rem`, unitless leading `1.65`, `max-width: 680px` (`~66ch`), `text-wrap: pretty`.
- **Tabular Data / Timers / Torque Specs:** `IBM Plex Mono`, `font-variant-numeric: tabular-nums`.
- **Mobile Inputs & Selects:** `1rem` (`16px` minimum to prevent iOS Safari zoom).

## 3. Spatial & Information Architecture (`better-layout` + `adhd-design-expert` + `ui-ux-pro-max`)
- **No giant single-page text wall:** Clean **Home Cover & Resume Bookmark** → **12-Week Categorized Shelf** → **Focused Single-Item Stepper** (plus 1-tap Overview list toggle) and `← 上一週 / 下一週 →` book footer.
- **Browser Back History:** Hash routing (`#/home`, `#/industry`, `#/catalog`, `#/week/w01/vocab/0`, `#/glossary`, `#/interview/0`, `#/sop/0`, `#/review`) so Android back & iPhone swipe-back work natively, with seamless fallback redirects for v2 bookmarks.
- **Responsive Dual Shell:**
  - Mobile (`< 920px`): Slim sticky bar (`scroll-padding-block-start: 112px`), 4-tab bottom thumb nav (`min-height: 52px`, `safe-area-inset-bottom`).
  - Desktop/Tablet (`≥ 920px`): Fixed left Book TOC sidebar (`272px`) covering Home, Industry Map, 144-Word Glossary, Weeks 1–12, Interview 32 Qs, SOP 6 Labs, and Flashcards.
- **Multi-User & Device Profiles + Bookmarks:**
  - Device auto-detected (`iPhone / iPad / Android 手機 / Windows 電腦 / Mac 電腦`).
  - Multiple independent user profiles per device; every profile isolates `lastRead`, `bookmarks[]`, `look`, `scaffold`, `speed`, `srs`, `mistakes`, `quizDone`, `visitedChapters`, and local-only `customSlots`.
- **Visual Clarity:** 7 inline geometric SVG concept diagrams (`svgIndustryPipeline`, `svgLegoFormula`, `svgEsdLoto`, `svgSensorActuator`, `svgYieldTrap`, `svgOpticalFlow`, `svgSopBlueprint`) + `一句話看懂` lead + dashed `白話說明` callouts.
