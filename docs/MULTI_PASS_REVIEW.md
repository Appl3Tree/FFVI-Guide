# Final Fantasy VI · Magitek Opera 100% Guide — 6-Pass Multi-Review & Remediation Log

Every finding from the independent design/accessibility, integration/performance, completionist ground-truth, and Gate-0 252-Rage catalog reviews has been remediated and verified.

**Unresolved Defects:** `0` Critical · `0` High (P0/P1) · `0` Medium (P2) · `0` Low (P3)

---

## Pass 1 & Pass 5 — Integration, Interactive Checkboxes, Deduplication & Performance

| ID | Priority | Finding | Resolution | Status |
| --- | --- | --- | --- | --- |
| INT-1 | **P0** | 40 tracked `TOOLS` (8), `LORES` (24), and `DANCES` (8) IDs had zero UI checkboxes, blocking 100% completion across all 3 playstyles. | Bound accessible `<input type="checkbox">` controls to `checked[entry.id]` / `onToggleChecked(entry.id)` across all 8 Tools, 24 Lores, and 8 Dances in `src/components/views/PartyAndAbilitiesView.tsx`, with live `done / total` tab badges and progress bars. | **RESOLVED** |
| INT-2 | **P1** | Walkthrough `pickup-*` IDs duplicated canonical Esper, Hero, Tool, Lore, Dance, Chest Location, and Bestiary IDs (25 duplicates). | Replaced duplicate `pickup-*` IDs with canonical IDs (`dance-water-harmony`, `lore-force-field`, `tool-chainsaw`, `tool-air-anchor`, `char-mog`, `char-shadow`, `loc-*`, `bestiary-*`), removed duplicate `pickup-ifrit-shiva-manual`, updated `gate-wob-end-ponr`, `gate-final-tower-force-field-ponr`, and `gate-sealed-gate-ponr`, and retained only the 9 genuine non-catalogued triggers. `ALL_PROGRESS_IDS.length === PROGRESS_ID_SET.size === TOTAL_TRACKABLES === 610` with 0 orphans. | **RESOLVED** |
| INT-3 | **P1** | `OperaHubView` `force-field-lore` watch card showed `metrics.heroesDone / 14` and `shadow-water-harmony` tracked Step 14 + `char-mog`. | Bound `force-field-lore` to `checked['lore-force-field']` (`0/1`, anchor `lore-force-field`) and `shadow-water-harmony` to `checked['pickup-wait-for-shadow'] + checked['dance-water-harmony']` (`0/2`, anchor `dance-water-harmony`) in `src/components/views/OperaHubView.tsx`. | **RESOLVED** |
| INT-4 | **P1** | `Molulu's Charm` misspelled as `'item-rel-mololus-charm'` / `"Mololu's Charm"` in `search.ts` and prose, breaking deep-linking. | Standardized to `'item-rel-molulus-charm'` / `"Molulu's Charm"` across `search.ts`, `walkthrough.ts`, `chestsDragonsColiseum.ts`, `partyAndAbilities.ts`, and `audit-search.mjs`, keeping `mololu` / `mololu's` / `mololus` in search keywords for typo tolerance. | **RESOLVED** |
| INT-5 | **P1** | Walkthrough Esper & Hero `<details>` rendered redirect-only stubs instead of inline at-use dossiers. | Replaced stubs in `src/components/views/WalkthroughView.tsx` with inline `CheckBoxRow` toggles (`checked[esper.checkId]`, `checked[hero.checkId]`), `esper.statBonusPr`, `esper.spellsTaught` rate chips, `hero.uniqueCommand` + recruitment/mechanics summary, plus compact secondary jump buttons. | **RESOLVED** |
| INT-6 | **P2** | Search dropped row-level `anchorId`s for 56 sub-abilities, 25 Coliseum trades, Cursed Shield guide, Dragons, Banquet/Cid guides; `ach-item-detector` pointed to `missable-chests`. | Emitted exact `trade.id`, `b.id`/`bu.id`/`t.id`/`lore.id`/`dance.id`, `dragon.id`, `'cursed-shield'`, `'banquet-guide'`, and `'cid-fish'` in `src/lib/search.ts`; updated `ach-item-detector` `linkedAnchor` to `'hidden-items'` in `src/data/achievementsAndEditions.ts`. | **RESOLVED** |
| INT-7 | **P2** | Toggling theme/spoiler/platform before initial cloud `getDoc` settled on a 0-progress device raised a bogus `0 vs. N` sync conflict. | Split `dirtyBeforeCloudLoadRef` into `progressDirtyBeforeCloudLoadRef` and `prefDirtyBeforeCloudLoadRef` in `src/hooks/useGuideProgress.ts` + extracted deterministic `resolveInitialCloudLoad` in `src/lib/syncEngine.ts` with regression coverage in `tests/syncEngine.test.ts`. | **RESOLVED** |
| INT-8 | **P2** | `Items & Relics` mounted all 265 cards unpaginated, and shared `query`/`missableOnly`/`remainingOnly` filters bled across tabs. | Added `ITEMS_PAGE_SIZE = 60` bounded pagination (with auto-expand on item deep-links) in `src/components/views/ChestsDragonsColiseumView.tsx` and clean filter resets inside `handleSelectTab` across both `ChestsDragonsColiseumView.tsx` and `EspersMagicShopsView.tsx`. | **RESOLVED** |

---

## Gate 0 — Complete 252 Pixel Remaster Gau Rage Catalog

| ID | Priority | Scope | Resolution | Status |
| --- | --- | --- | --- | --- |
| RAGE-1 | **Gate 0** | Expand Gau Rage reference from Top-20-only to the complete verified 252-entry Pixel Remaster catalog with 0 B cold-load impact. | Authored `src/data/ragesEncyclopedia.ts` (all 252 PR Rages in menu order `#001–#252`: exact `4` Non-Bestiary traps, `9` Starting, `20` Top Meta, `6` Boss Rages, `114` cutoff-gated missables, 0 GBA-only Rages), isolated into `encyclopedia-rages` chunk in `vite.config.ts`, lazily loaded in `PartyAndAbilitiesView.tsx` with 5 filter pills + `60/page` pagination + 75% PR proc & 4 Non-Bestiary banners, and locked with exact assertions in `scripts/audit-data.mjs`. | **RESOLVED** |

---

## Pass 2 & Pass 6 — Visual Design, SVG Precision, Contrast & Modal Stacking

| ID | Priority | Finding | Resolution | Status |
| --- | --- | --- | --- | --- |
| UI-1 | **P1** | `BackupModal` rendered after `SyncConflictModal` at equal `z-50`, allowing visual occlusion + keyboard focus trap deadlock. | Moved `SyncConflictModal` last in `src/App.tsx`, elevated backdrop to `.ff6-modal-backdrop-conflict` (`z-[60]`), added `useEffect` auto-closing all sibling overlays whenever `conflict` activates, and guarded top-rail modal triggers against `conflict` and sibling open states. | **RESOLVED** |
| UI-2 | **P1** | `EsperMagiciteMatrixSchematic` checked `permanent-missable` before `ragnarok`, making the blue `CHCE` badge unreachable. | Reordered `esperBadge()` in `src/components/ui/EsperMagiciteMatrixSchematic.tsx` to check `ragnarok` (`CHCE`) and `odin`/`raiden` (`CONV`) before `permanent-missable` (`MISS`). | **RESOLVED** |
| UI-3 | **P1** | `EsperMagiciteMatrixSchematic` stat bonus strings (`Strength +2 (PR v1.1.0+)`) and `'Stamina & Utility'` / `'Speed (PR +2!)'` crowded SVG card borders. | Stripped `\s*\(PR v1\.1\.0\+\)` inside `compactStatBonus()` and shortened group labels to `'Speed (+2)'` and `'Utility / Stam.'`. | **RESOLVED** |
| UI-4 | **P1** | Dark-mode SVG `PONR`/`MISS` badges (`#ffffff` on `#f43f5e`) measured `3.67:1` (`< 4.5:1`). | Updated `.dark .svg-ponr-badge { fill: #be123c; }` in `src/index.css` (`#ffffff` on `#be123c` = **`6.29:1` WCAG AA**). | **RESOLVED** |
| UI-5 | **P2** | Light-mode natural-learner spell pill (`bg-sky-500/15 text-esper`) dipped to `4.29:1` over checked emerald rows. | Replaced with `.ff6-pill.magic-grey` (`#0369a1` on solid `#e0f2fe` = **`5.17:1` WCAG AA**, immune to row tint) in `src/components/views/EspersMagicShopsView.tsx`. | **RESOLVED** |
| UI-6 | **P3** | Wrapped sticky mobile header (`<640px`) could clip jumped anchor targets at `scroll-mt-32`. | Standardized mobile anchor scroll offsets to `scroll-mt-36 sm:scroll-mt-24` across all 6 view files (`WalkthroughView`, `ChestsDragonsColiseumView`, `PartyAndAbilitiesView`, `EspersMagicShopsView`, `BestiaryView`, `AchievementsView`). | **RESOLVED** |

---

## Pass 3 & Pass 4 — Completionist Ground-Truth, Spoiler-Safe Hygiene & Data Quality

| ID | Priority | Finding | Resolution | Status |
| --- | --- | --- | --- | --- |
| COMP-1 | **P1** | Imperial Banquet 49-pt dialogue weights were inverted/missing, `#093 Mega Armor` was falsely listed during the 2-min dinner break, and the 5 Palace chests had wrong loot/timing. | Corrected all 10 scored Banquet actions summing to `49/49`, restricted `#093 Mega Armor` strictly to the 4-min exterior palace ramparts Magitek soldier, and fixed the 5 Palace chests to `Alarm Earring, X-Potion, Ether, Gale Hairpin, Holy Water` looted post-banquet in `walkthrough.ts` & `chestsDragonsColiseum.ts`. | **RESOLVED** |
| COMP-2 | **P2** | Solitary Island Cid Fish guide gave false "re-enter beach" respawn tip. | Replaced with speaking to Cid inside the cabin without catching a fish to refresh shore spawns (noting talking ticks decay) in `walkthrough.ts` & `chestsDragonsColiseum.ts`. | **RESOLVED** |
| COMP-3 | **P2** | Edgar discount omitted Slot-1 visible party leader rule; Step 2 showed unattainable half-price Tools during solo Terra visit. | Specified **"Edgar in Slot 1 (visible party leader)"** across all shop/walkthrough copy and corrected Step 2 Visit 1 prices to `500g` `Noiseblaster` / `750g` `Bioblaster`. | **RESOLVED** |
| COMP-4 | **P2** | Step 4 mislabeled `#025`/`#026` as Darkside/Specter, Step 5 held Terra's `#030`/`#031`, and `bestiary.ts` tagged Narshe Defense `#024`/`#053–#055` as `"Esper Cave"`. | Documented non-Bestiary Narshe light-maze Rages (`Darkside`/`Specter`/`Eukaryote`), moved `'030', '031'` to Step 4, attributed `#025`/`#026` to Locke's South Figaro secret passage, and renamed `"Esper Cave"` on `#024`, `#053–#055` to `"Narshe Cliffs (Battle for Narshe)"`. | **RESOLVED** |
| COMP-5 | **P2** | Remaining `spoilerSafe = true` leaks ("Wait for Shadow", "loses Shadow", "WOB/WOR", "reshapes the world", "Ruined Town", "General Leo", `col-01-shadow`). | Added spoiler-safe defaults + `spoiler*` overrides across `progressIds.ts`, `walkthrough.ts`, `chestsDragonsColiseum.ts`, `achievementsAndEditions.ts`, `partyAndAbilities.ts`, `OperaHubView.tsx`, `PreCutoffGateCard.tsx`, `WalkthroughView.tsx`, `ChestsDragonsColiseumView.tsx`, `AchievementsView.tsx`, `App.tsx`, and locked with expanded terms in `scripts/audit-search.mjs`. | **RESOLVED** |
| COMP-6 | **P2** | 6 weapon `"FireBonusesMAG +2"` and 4 relic `"...command.AGI +5"` glued strings in `itemsEncyclopedia.ts`. | Split all 10 strings cleanly in `src/data/itemsEncyclopedia.ts` and added an automated glued-string regression guard to `scripts/audit-data.mjs`. | **RESOLVED** |

---

## T3-06 — Independent Review & Security Audit (GBA Advance Bonus & PR Refinements)

Independent `reviewer` (`FF6DeepReview`) and `security-reviewer` (`FF6SecReview`) passes executed on all new and modified files:

- **Security Audit (`FF6SecReview`):** **0 findings** (0 Critical, 0 High, 0 Medium, 0 Low). Verified zero XSS/DOM sinks, strict 16 KB UTF-8 byte cap before `JSON.parse` in `src/lib/gbaBonusStorage.ts`, prototype-pollution rejection + strict 10-ID allowlist, per-UID storage isolation, zero Firestore `/users/{uid}/guides/ff6` schema impact, and strict `style-src 'self'` CSP compliance (`0` inline `style=` attributes).
- **Specialist Code, UX & Factual Review (`FF6DeepReview`) — all 6 findings + 1 visual polish remediated:**

| ID | Priority | Finding | Resolution | Status |
| --- | --- | --- | --- | --- |
| T306-1 | **P1** | `#325 Storm Dragon` listed `Absorbs Ice` (fan-site mis-copy from `#324 Ice Dragon`) instead of `Absorbs Wind`. | Restored `Absorbs Wind` in `src/data/bestiary.ts` and `Wind (Absorbs Wind)` in `src/data/chestsDragonsColiseum.ts`. | **RESOLVED** |
| T306-2 | **P1** | `#327 Skull Dragon` listed as `Undead` with no Poison absorption (contradicting PR/GBA/SNES datamines). | Restored `Absorbs Poison` and explicit non-Undead warning in `src/data/bestiary.ts` and `src/data/chestsDragonsColiseum.ts`. | **RESOLVED** |
| T306-3 | **P2** | Coliseum rules banner described SNES pre-match heal instead of Pixel Remaster's post-match heal. | Updated `src/components/views/ChestsDragonsColiseumView.tsx` to instruct healing before entering and note post-match HP/MP & non-Imp status recovery. | **RESOLVED** |
| T306-4 | **P2** | Soul Shrine Glutturn cards rendered duplicated `"Green Glutturn Glutturn"` headings. | Removed redundant `" Glutturn"` suffix in `src/components/views/GbaBonusView.tsx` and added SSR regression guard in `tests/gbaBonusView.test.tsx`. | **RESOLVED** |
| T306-5 | **P3** | Diabolos guardian boss summary stated `All non-weak elements per Barrier state` absorbed instead of 1 absorbed + 6 nullified. | Split `bossAbsorbs` (`1 absorbed element per Barrier state`) and `bossImmunities` (`Nullifies the other 6 non-weak elements per Barrier state`) in `src/data/gbaBonus.ts`. | **RESOLVED** |
| T306-6 | **P3** | Safety callout said `"14 ultimate items"` while header/table said `"15 exclusive items"`. | Aligned callout in `src/components/views/GbaBonusView.tsx` to `"15 exclusive items (14 ultimates + Excalipoor)"`. | **RESOLVED** |
| T306-7 | **Visual** | Sidebar badge `"GBA Only"` wrapped onto two lines in the desktop nav rail. | Shortened nav badge in `src/App.tsx` to crisp single-line `"GBA"`. | **RESOLVED** |
