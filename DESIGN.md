# DESIGN.md — 半導體設備 FSE 英文實戰手冊 (v4.0)

> Grounded in **22 curated GitHub Skill repos (188 `SKILL.md` files)** on `H:\AgentSkills\textbook-web-pack\`, centered on:
> `qiaomu-design` (`chinese-typography.md` + `apple-fluid-interfaces.md`), `mobile-design-system-cjk`, `interaction-design-skills`, `wshobson-ui-design`, `visual-explainer`, `svg-research-figure`, `ste100-simple-english`, `english-100-skills`, `impeccable`, `ui-ux-pro-max-skill`, `jakubkrehel/skills`, `teach-me-everything`, and `study-guide`.

## 1. CJK Typography & Anti-Awkward-Wrap Redlines (`chinese-typography.md` + `mobile-design-system-cjk`)
- **Native Traditional Chinese Font Stack:** Zero bloated CJK webfonts (`Noto Sans TC` removed); pairs lightweight `IBM Plex Sans` + `IBM Plex Mono` with crisp native `PingFang TC` / `Hiragino Sans CNS` / `Microsoft JhengHei`.
- **Zero Negative Tracking & Clean Weights:** `letter-spacing: 0` across all Chinese text; headings use crisp `font-weight: 600` (no pseudo-bold `700` blur); `line-break: strict`.
- **Golden Mobile Copy Budget:** Every Week card uses `W01` badge + `≤11 char` single-line title + 2-line clamped summary + single-row `nowrap` tag/duration strip — impossible to split `自/介`, `陷/阱`, or `4/題小測` on 360px–390px screens.
- **No Floating Header-Covering Update Banner:** Update strip renders cleanly inline under the slim topbar with single-line ellipsis truncation and `nowrap` CTA.
- **Dark Mode AAA Contrast:** Night look body text uses `#EDF3F8` on `#0E151B` (≥7:1 AAA contrast for dense Chinese strokes).

## 2. Visual-First & Interactive Learning Architecture (`visual-explainer` + `interaction-design-skills` + `apple-fluid-interfaces`)
- **20 Theme-Aware SVG Illustrations:**
  - **3 Interactive Clickable Picture Dictionaries** (Tools & Safety, Semiconductor Tool Anatomy, Office & Meeting Desk — tap any illustrated item to hear studio audio & see syllable breakdown).
  - **8 Visual Grammar Blueprints** (SVO, 3 Tenses Timeline, Sequence Flow, If-Condition, Politeness Ladder, Safety Imperative/Ban, SOP Passive State, Tolerance Range Ruler).
  - **Phonics Stress Wave + Word-Root Lego Diagram + 7 Industry/Troubleshooting/SOP Diagrams**.
- **4 Hands-On Interactive Micro-Games:**
  1. Interactive Syllable Tapper (tap each syllable block to highlight stress beat)
  2. Sentence Lego Tap-Builder (assemble scrambled English workplace/SOP sentences with instant verification & audio)
  3. Match Pairs Game (6-pair EN↔ZH matching challenge drawn from 300 words)
  4. Listen & Pick Audio Challenge (hear American female teacher first, pick the right word & meaning)
- **Tactile Micro-Interactions:** 100ms `:active { transform: scale(0.97); }` on all buttons/cards, `@media (hover: hover)` scoped hovers, bottom-sheet scroll-lock (`body.sheet-open`), and `prefers-reduced-motion` support.
- **4-Phase Tabbed Curriculum:** 12 weeks split into 4 crisp phase tabs (3 airy visual cards per view) instead of a crowded 12-row vertical text wall.
