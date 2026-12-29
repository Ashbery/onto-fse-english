# Design System & Open-Source Stack — FSE 英文實戰手冊 v5.2.1

## 1. Open-Source UI, Motion & Illustration Stack
- **Framework**: React 19 + TypeScript + Vite 6 + Tailwind CSS v4 (compiled cleanly to static `dist/` for GitHub Pages)
- **UI Primitives & Tokens**: Radix UI (`@radix-ui/react-progress`), CVA + Tailwind CSS semantic tokens
- **Physics & Native Components**:
  - **Motion** (`motiondivision/motion`): spring `layoutId` sliding tab indicators, `layoutId` flying-tile sentence builder, 3D `rotateY(180deg)` perspective flashcard flip, horizontal shake feedback, `<MotionConfig reducedMotion="user">`
  - **Vaul** (`emilkowalski/vaul`): native iOS drag-to-dismiss spring bottom sheet drawer
  - **Sonner** (`emilkowalski/sonner`): silky stacked toast notifications
  - **Lucide React** (`lucide-icons/lucide`): 100% designer-crafted vector icons
  - **Canvas Confetti** (`catdad/canvas-confetti`): celebration bursts on mastery
- **Studio-Grade 3D Illustrations**: 4 custom zero-text studio 3D WebP illustrations (`pic_tools.webp`, `pic_machine.webp`, `pic_office.webp`, `pic_fab.webp`) with interactive pulsing Motion hotspot pins overlaid on real object coordinates.

## 2. Motion & Mobile-Native Rules Enforced
- Grounded in modern design principles: strict typography hierarchy, CJK font stack, responsive layouts, and proper contrast ratios across all components.
