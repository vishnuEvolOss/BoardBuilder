# Board & Builder

A polished React 18 + Vite web app featuring:

- **Design System** with theming, atoms, and molecules.
- **Layout Builder** (12‑column responsive grid editor with drag/resize, collision resolution, per‑breakpoint layouts, and undo/redo).
- **Kanban Board** (columns/cards CRUD, drag‑and‑drop, search, tags, undo/redo, virtualization).

## Quick Start

- Install: `npm install`
- Develop: `npm run dev`
- Build: `npm run build`
- Preview production build: `npm run preview`
- Test: `npm run test`

Routes:
- `/` Design System showcase
- `/builder` Layout Builder
- `/kanban` Kanban Board

Keyboard shortcuts:
- Builder: Arrow = move, Shift+Arrow = resize, Ctrl/Cmd+Z = Undo, Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y = Redo.

---

## Design Tokens & Theming

Implemented via CSS variables in `src/styles/index.css`. Dark is default; `:root.light` overrides for light theme. Preference is persisted (`bb:theme`) and honors `prefers-color-scheme`.

- Colors
  - `--bg`, `--panel`, `--text`, `--muted`, `--brand`, `--brand-600`, `--border`, `--shadow`
- Radii
  - `--radius: 12px`
- Spacing scale
  - `--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-6: 24px`, `--space-8: 32px`
- Typography
  - `--font-sans: system font stack`
- Focus
  - `:focus-visible` ring using `--brand`

Theme logic: `src/hooks/useTheme.js` + `ThemeToggle`. Applies `.light` class on `documentElement`, persists to localStorage, and initializes from system preference.

---

## Architecture Overview

- Vite + React 18 + CSS Modules
- Routing: `react-router-dom` (App shell + nested routes)
- State: Local state + custom hooks; **Zustand** for Builder and Kanban domain stores
- Testing: Vitest + Testing Library (minimal sample)

Project structure (key parts):
- `src/components/ds/*`: Atoms (Button, IconButton, TextField, Select, Switch, Checkbox, Badge, Tooltip)
- `src/components/molecules/*`: Modal (focus trap), Tabs (keyboard nav), Toast (provider), InlineAlert
- `src/features/builder/*`:
  - `grid.js`: 12‑col grid math, snap, `toPixels`, collision + vertical compaction
  - `store.js`: per‑breakpoint layouts (xs/sm/md/lg), selection, history (undo/redo)
  - `BuilderCanvas.jsx`: drag/resize with rAF throttling, keyboard navigation, Export/Import (all BPs), A11y (`aria-keyshortcuts`, instructions)
  - `Builder.module.css`: canvas and card styles
- `src/features/kanban/*`:
  - `store.js`: columns/cards CRUD, tags, filters, undo/redo, persistence
  - `KanbanBoard.jsx`: UI with inline edits, color pickers, DnD, search+tag filters, virtualization
  - `VirtualList.jsx`: simple windowed list for large columns
  - `searchWorker.js`: optional Web Worker for debounced search matching
  - `Kanban.module.css`: styles
- `src/utils/a11y.js`: focus trap helper (used by Modal)
- `src/styles/*`: global styles and app layout

### Design System
- Theming tokens consumed across components
- Accessible atoms: labeled inputs with `aria-*`, focus rings, keyboardable controls
- Molecules: Modal with focus trap + Esc; Tabs with arrow/home/end; Toast provider with live region; InlineAlert for inline status

### Layout Builder
- 12‑column snap grid.
- Drag/resize: pointer events + rAF throttle.
- Collision: simple vertical compaction `resolve()`.
- Responsive: per‑breakpoint layouts (auto from container width), persisted; export/import all BPs.
- Keyboard: selection on focus; Arrow moves, Shift+Arrow resizes; Undo/Redo.
- A11y: focusable cards, instructions via `aria-describedby`, `aria-keyshortcuts`.

### Kanban Board
- Columns/cards CRUD; DnD between and within columns (HTML5 drag API with drop zones).
- Inline editing (titles), color pickers, description textarea with save on blur/Enter.
- Tags on cards with tag chips; tag filters and debounced search.
- Optional Worker does search matching off‑thread; virtualization for columns with many cards.
- Undo/Redo via Zustand history snapshots; persisted to localStorage.

---

## Trade‑offs & Rationale

- **CSS Modules vs Tailwind**: Chose CSS Modules for explicit, minimal dependencies. Tailwind is allowed but omitted to keep bundle lean and styles inspectable for the assessment.
- **Custom DnD for Kanban**: Avoided heavy drag libs to keep control and reduce size. HTML5 DnD suffices for the scope; for more complex interactions, a library may be preferable.
- **Collision/Compaction**: Simple vertical pushdown is predictable and fast. More advanced packing could be added later.
- **Undo/Redo**: Snapshot history per domain (Builder per‑BP; Kanban flat). Efficient enough at this app scale.
- **Web Worker**: Optional, used only for search; gracefully falls back to main‑thread filtering.
- **No TypeScript**: Sticking to the constraint (plain JS). In a real project TS would improve safety.
- **Minimal tests**: Sample present to show setup; given time constraints, prioritized a11y and UX polish.

---

## Build & Run Notes

- Environment variables: `.env` files are ignored by default; add `VITE_*` variables if needed.
- Assets: built by Vite; output in `dist/`.
- Browser support: modern evergreen browsers.

---

## Accessibility Summary

- Keyboard navigable Modal (Esc to close, focus trap), Tabs (arrow nav), Builder cards (focusable with instructions), clearly visible focus outlines.
- ARIA roles/labels: `role=dialog`, `aria-modal`, `role=tablist`/`tab`/`tabpanel`, `role=status/alert` for InlineAlert, `aria-describedby` and `aria-keyshortcuts` on Builder canvas.
- Screen reader tips: Offscreen instructions for Builder keyboard shortcuts.

---

## Data Persistence & Import/Export

- Builder: `bb:builder:v2` with `{ layouts, currentBp }` (per‑breakpoint). Export includes all BPs. Backward compatible with single layout array import.
- Kanban: `bb:kanban:v1` with `{ columns }`.

---

## Known Enhancements (Future Work)

- Builder: live snap preview ghost, keyboard resize handles shortcuts (Alt+Arrows), a11y announcements.
- Kanban: richer card detail modal, keyboard DnD, batch tag edit.
- Tests: broaden coverage for stores and a11y interactions.
