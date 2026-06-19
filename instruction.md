# Frontend instructions

Conventions to follow whenever working on the React frontend in this project.

## 1. Styling — styled-components, colocated, at the bottom of the file

- Use `styled-components` for **all** layout and visual styling. No CSS Modules, no Tailwind, no global CSS files, no plain `className=` for layout.
- Put `styled.X` declarations in the **same `.tsx` file** as the component that uses them — never in a separate `*.styles.ts` file.
- Place the styled declarations at the **bottom of the file**, **after** the component(s) that consume them. The component should be the first thing readers see; the styled blocks sit below the `export`.
- The only allowed global CSS is a small `createGlobalStyle` in `src/app/providers/ThemeProvider.tsx` (resets, base font, `touch-action: manipulation`).

```tsx
// ✅ component first, styled declarations below
export const RoomCard = (props) => (
  <Card>
    <Title>{props.title}</Title>
  </Card>
);

const Card = styled.article`
  padding: 12px;
  background: ${({ theme }) => theme.surface};
`;
const Title = styled.h3`
  font-weight: 700;
`;
```

## 2. Architecture — Feature-Sliced Design (FSD)

Organize `src/` top-down by layer. A layer may only import from layers **below** it.

```
app  →  pages  →  widgets  →  features  →  entities  →  shared
```

- `app/` — entry point, providers, global routing
- `pages/` — route-level compositions (one folder per route)
- `widgets/` — large composite blocks (combine features + entities)
- `features/` — user-facing interactions, one verb each (`create-room`, `place-stone`, `board-zoom`)
- `entities/` — business entities with `ui/`, `model/`, `api/` segments (`room`, `match`, `player`)
- `shared/` — reusable libs, primitive UI kit (`Button`, `Dialog`, `Input`), API clients, config

Each slice uses segment folders: `ui/`, `model/`, `lib/`, `api/`, `config/`. Within a slice, `ui/` may import from sibling `model/`, `api/`, `lib/`.

Re-export the slice's public surface from an `index.ts` so consumers import from the slice root (`@/features/board-zoom`), not from deep paths (`@/features/board-zoom/ui/ZoomControls`).

## 3. Responsive — mobile-first

- Design for ~360 px width first; layer tablet/desktop styles via `@media (min-width: …)` only.
- Never use `@media (max-width: …)` for primary layout.
- Pull breakpoints from `@/shared/config/breakpoints.ts` (`bp.sm = 480`, `bp.md = 768`, `bp.lg = 1024`). Don't hardcode pixel values.
- Touch targets ≥ 44 px on mobile (smaller is OK from `bp.md` upward).
- Prefer `clamp()`, percentages, `flex`, and `grid auto-fill/minmax` over fixed widths. No layout should overflow a 360 px viewport.
- Use `100dvh` (not `100vh`) where the layout needs full viewport height — accounts for mobile browser chrome.

## 4. TypeScript & imports

- TS strict mode. No `any` in component props or API boundaries.
- Use the `@/*` path alias (mapped to `src/*` in `tsconfig.json` + `vite.config.ts`) — no `../../../` relative imports across layers.
- Export named components and types only — no default exports.

## 5. State & side effects

- Keep component-local UI state in `useState` / `useRef`. Lift to a feature's `model/` (custom hooks) when it grows past one component or needs persistence (e.g. `useBoardZoom`).
- Persist user-visible preferences in `localStorage` from inside the hook that owns the state (see `features/board-zoom/model/useBoardZoom.ts`).
- Avoid prop-drilling more than one level — colocate via composition or a small hook in the slice.

## 6. Theme

- All colors, surfaces, and semantic tokens come from `@/shared/config/theme.ts`. Reference them via `${({ theme }) => theme.x}` in styled-components — never hardcode hex values in component files.
- New tokens go in `theme.ts` first, then are consumed.

## 7. What NOT to do

- ❌ Separate `*.styles.ts` files
- ❌ styled declarations at the **top** of the file
- ❌ Inline `style={{ … }}` for anything beyond a dynamic numeric value (e.g. animations)
- ❌ Importing from a higher FSD layer (e.g. `entities/` importing from `features/`)
- ❌ Fixed-pixel widths that break below 360 px
- ❌ Hardcoded breakpoints or theme colors
