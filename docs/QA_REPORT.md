# Final Fantasy VI · Magitek Opera 100% Guide — Production QA & Verification Report

**Target Edition:** Final Fantasy VI Pixel Remaster (v1.1.0–v1.2.0+ parity; GBA Advance deltas strictly quarantined).  
**Release Gate Verdict:** **PASS** — `0` unresolved Critical, `0` High (P0/P1), `0` Medium (P2), `0` Low (P3).

---

## 1. Automated Verification Matrix

| Check Command | Result | Observed Output Summary |
| --- | --- | --- |
| `npm run typecheck` (`tsc -b`) | **PASS** | `0` TypeScript errors across all strict `src/` and `tests/` modules. |
| `npm run lint` (`eslint .`) | **PASS** | `0` ESLint errors or warnings. |
| `npm test` (`vitest run`) | **PASS** | **3/3 test files · 38/38 tests passed** (`storage.test.ts`, `companionMode.test.ts`, `syncEngine.test.ts`, including pre-cloud-load preference-toggle regression test). |
| `npm run audit:data` | **PASS** | 346 Bestiary (`262` normal + `84` bosses, `103` missable, `4` non-Veldt), `265` Items (`100%` bidirectional drops/steals, `0` glued stat strings, `0` GBA-only leaks), **`252` Gau Rages** (`114` missable, `4` non-Bestiary, `9` starting, `20` meta, `0` GBA-only), `27` Espers, `54` Spells, `27` Shops, `14` Heroes, `214/88` Chests, `50/16` Hidden, `8` Dragons, `25` Coliseum Trades, `37` PS4/Steam Trophies / `36` Xbox (`1,000G`), **`610` Firestore-safe canonical progress IDs** (`0` duplicates, `0` orphans, `1:1` True 100% parity). |
| `npm run audit:missables` | **PASS** | All `14` permanent PONR gates verified across `story`, `platinum`, and `100%` playstyles; `0` pre-trigger paradoxes; canonical `dance-water-harmony` and `lore-force-field` gate bindings verified; exact `88` missable chests / `16` missable hidden / `103` missable Bestiary enforced. |
| `npm run audit:search` | **PASS** | **`709` indexed documents** spanning all 11 `SearchDocument['kind']` types; **`0` spoiler leaks** in `spoilerSafe = true`; `49` safe recall queries (exact row/section `anchorId`s + `Molulu's Charm` / `Mololu's Charm` alias) + `9` full-spoiler queries + `14` spoiler-toggle assertions passed. |
| `npm run build` | **PASS** | Clean Vite production build + `dist/404.html` SPA mirror (`3.11s`). |

---

## 2. Cold-Load Bundle, CSP & Style Hygiene

- **Inline Styles:** `0` inline `style=` attributes and `0` `.style.` DOM mutations across `src/`, `index.html`, and `public/`.
- **Strict Production CSP (`dist/index.html`):** `style-src 'self'`, `script-src 'self'`, `font-src 'self'`, `object-src 'none'`, `worker-src 'none'`.
- **Fonts:** Self-hosted `latin`-only `@fontsource/{cinzel,inter,jetbrains-mono}` (`0` `latin-ext` imports or assets).
- **Cold-Load Preloads (`dist/index.html`):** ONLY `vendor` is modulepreloaded alongside `index` JS/CSS. **0 B cold-load preloads** for:
  - `firebase` (`437.21 kB` / `95.12 kB` gzip — lazy on cloud session or explicit sign-in)
  - `encyclopedia-bestiary` (`141.05 kB` / `19.91 kB` gzip — lazy on Bestiary tab / Walkthrough Bestiary expand)
  - `encyclopedia-items` (`85.05 kB` / `16.23 kB` gzip — lazy on Items & Relics tab)
  - `encyclopedia-rages` (`49.29 kB` / `8.18 kB` gzip — lazy on Slots & 252 Rages tab)

---

## 3. Accessibility, Contrast & Responsive Verification

- **WCAG 2.1 AA Contrast (Both Dark & Light Themes):**
  - Dark SVG `PONR` / `MISS` badges (`.dark .svg-ponr-badge` `#be123c` + `#ffffff` text): **`6.29:1`** (≥ 4.5:1 AA).
  - Light checked Natural-Learner spell pill (`.ff6-pill.magic-grey` `#0369a1` on solid `#e0f2fe`): **`5.17:1`** (≥ 4.5:1 AA, immune to checked-row background tint).
  - Focus rings and control borders verified ≥ `3:1` non-text contrast across both Opera Velvet & Brass Dark and Narshe Snow & Parchment Light.
- **Modal Stacking & Keyboard Navigation:**
  - `SyncConflictModal` mounts last in `App.tsx` at `z-[60]` (`.ff6-modal-backdrop-conflict`), auto-closes sibling modals/drawers on conflict activation, and disables top-rail modal triggers while a conflict is open.
  - All `role="tablist"` and `role="radiogroup"` controls implement roving `tabIndex`, Arrow keys, `Home`, and `End`.
- **100% UI Completion Reachability:**
  - All `610` canonical progress IDs (`24` stops, `9` non-catalogued route triggers, `51` chest/hidden locations, `8` Legendary Dragons, `27` Espers, `14` Heroes, `8` Tools, `24` Lores, `8` Dances, `346` Bestiary entries, `37` Trophies, `54` Magic Spells) have interactive checkboxes reachable strictly through the UI.
- **Bounded DOM & Mobile Scroll Offsets:**
  - `BestiaryView` (`60/page`), `Items & Relics` (`60/page`), and `252 Gau Rages` (`60/page`) all bound initial DOM render size and auto-expand on search deep-links.
  - All view anchor cards and sub-ability rows use `scroll-mt-36 sm:scroll-mt-24` so wrapped mobile sticky headers never clip jumped headings (`320px`, `390px`, `768px`, `1440px` clean, `0px` horizontal overflow).
