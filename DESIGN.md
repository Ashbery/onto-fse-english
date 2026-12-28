# Design System & Open-Source Stack — FSE 英文實戰手冊 v5.0

## 1. Open-Source UI, Motion & Illustration Stack (Zero Hand-Coded Ugly SVG / Vanilla DIY)
- **Framework**: React 19 + TypeScript + Vite 6 + Tailwind CSS v4 (compiled cleanly to static `dist/` for GitHub Pages)
- **UI Primitives & Tokens**: `shadcn/ui` (`★131.8k`, CVA + Radix Progress / Tabs / Slot + semantic tokens)
- **Animated Components**:
  - **Magic UI** (`magicuidesign/magicui`, `★24.6k`): `BlurFade`, `BorderBeam`, `NumberTicker`, `AnimatedCircularProgressBar`, `ShimmerButton`, `RippleButton`, `MagicCard`
  - **Motion Primitives** (`ibelick/motion-primitives`, `★7.3k`): `AnimatedBackground`, `TransitionPanel`
  - **React Bits** (`DavidHDev/react-bits`, `★55.2k`): `ClickSpark`
- **Physics & Native Components**:
  - **Motion** (`motiondivision/motion`, `★37.5k`): spring `layoutId` sliding tab indicators, `layoutId` flying-tile sentence builder, 3D `rotateY(180deg)` perspective flashcard flip, horizontal shake feedback, `<MotionConfig reducedMotion="user">`
  - **Vaul** (`emilkowalski/vaul`, `★8.8k`): native iOS drag-to-dismiss spring bottom sheet drawer
  - **Sonner** (`emilkowalski/sonner`, `★13.8k`): silky stacked toast notifications
  - **Lucide React** (`lucide-icons/lucide`, `★26.8k`): 100% designer-crafted vector icons
  - **Canvas Confetti** (`catdad/canvas-confetti`, `★12.8k`): celebration bursts on mastery
- **Studio-Grade 3D Illustrations**: 4 custom zero-text studio 3D WebP illustrations (`pic_tools.webp`, `pic_machine.webp`, `pic_office.webp`, `pic_fab.webp` — 180 KB total) with interactive pulsing Motion hotspot pins overlaid on real object coordinates.

## 2. Motion & Mobile-Native Rules Enforced
- Grounded in `emilkowalski/skills` (`★68.9k`: `emil-design-eng`, `mobile-native`, `choreograph`, `pick-ui-library`), `joeseesun/qiaomu-design` (`chinese-typography.md`), `Ludi-Herry/mobile-design-system-skill`, and `oil-oil/oil-ui` (`oil-motion-effect`).
- Exact Emil curves: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, 100ms Duolingo-inspired 3D push feedback, `@media (hover: hover) and (pointer: fine)` hover gating, `16px` minimum input font size, `viewport-fit=cover` + `safe-area-inset-bottom`, native CJK font stack, `font-weight: 600` headings, `line-break: strict`, and `≤11` char single-line week headers at 360px.
