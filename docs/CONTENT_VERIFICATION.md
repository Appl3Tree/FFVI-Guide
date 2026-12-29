# Final Fantasy VI · Magitek Opera 100% Guide — Gate 0 Content Verification & Ground-Truth Audit

**Primary Target Edition:** *Final Fantasy VI Pixel Remaster* (Steam / PS4 / Nintendo Switch / Xbox Series X|S / Mobile, patch parity v1.1.0–v1.2.0+).  
**Non-Conflation Policy:** Every collectible total, Bestiary entry, Esper, Spell, Shop, and Item in this guide is verified strictly for Pixel Remaster across $\ge 2$ authoritative sources. *Final Fantasy VI Advance* (GBA) exclusive dungeons, Espers, superbosses, and ultimate weapons are explicitly separated into `EDITION_DELTAS` and **never** mixed into Pixel Remaster totals.

---

## 1. Gate 0 — GameFAQs Top-Guide Table of Contents Parity Matrix

Cross-verified against the two dedicated Pixel Remaster 100% guides on GameFAQs (`mynockx` FAQ #79876 & `bover_87` FAQ #79866) and classic mechanics reference `Djibriel` (GBA FAQ #51030):

| Guide Domain | `mynockx` (PR #79876) | `bover_87` (PR #79866) | `FFVI-Guide` Structured Implementation |
| --- | --- | --- | --- |
| **Chronological Walkthrough (WOB + WOR)** | Sec 3 (38 WOB) + Sec 4 (37 WOR) | Sec 2 (Act I) + Sec 3 (Act II) | `src/data/walkthrough.ts` — 24 chronological stops across Acts I–IV with 14 live permanent PONR `PreCutoffGate`s |
| **Missables & PONR Checklist** | Inline in walkthrough | Sec 4 (Missable Walkthrough) | `src/data/walkthrough.ts` + `src/data/progressIds.ts` + `scripts/audit-missables.mjs` (14 PONR cutoffs, 88 chests, 16 hidden, 103 Bestiary, 4 non-Veldt kill-on-sight) |
| **14 Playable Characters** | Sec 2.1–2.15 | Sec 6.1 + Sec 7.2 | `src/data/partyAndAbilities.ts` — `PARTY_CHARACTERS` (all 14 heroes with WOB/WOR recruitment, base stats & PR fixes) |
| **Sub-Abilities (Blitz, Bushido, Tools, Lore, Dance, Slots, Rage)** | Inline + Sec 5.2 | Sec 7.3 Abilities | `src/data/partyAndAbilities.ts` (`BLITZES` 8, `BUSHIDOS` 8, `TOOLS` 8, `LORES` 24, `DANCES` 8, `SLOT_OUTCOMES` 8, `TOP_RAGES` 20) + lazy-loaded `src/data/ragesEncyclopedia.ts` (all **252** verified PR Gau Rages, `encyclopedia-rages` chunk) |
| **Espers (27 Magicite) & PR Stat Growth** | Sec 7 Espers | Sec 6.3 + Sec 7.4 | `src/data/espersMagicShops.ts` — `ESPERS` (all 27 PR Espers with PR v1.1.0+ rebalanced level-up bonuses) |
| **Magic & Spell Learnsets (54 Spells)** | Sec 6 Magic | Sec 6.2 + Sec 7.3 | `src/data/espersMagicShops.ts` — `MAGIC_SPELLS` (9 White + 24 Black + 21 Grey = 54 spells + natural Terra/Celes learners) |
| **Sidequests & Minigames** | Inline WOR | Sec 5.1–5.11 | `src/data/chestsDragonsColiseum.ts` — `LEGENDARY_DRAGONS` (8), `BANQUET_SCORE_GUIDE`, `CID_FISH_GUIDE`, `CURSED_SHIELD_GUIDE`, `CHEST_UPGRADE_TRAPS` |
| **Dragon's Neck Coliseum** | WOR Ch 7, 20, 34 | Sec 5.5 + Sec 6.4 | `src/data/chestsDragonsColiseum.ts` — `COLISEUM_TRADES` (Top 25 verified PR trades & betting chains) |
| **Items, Equipment & Shops** | Sec 5.1–5.8 | Sec 7.6 + Sec 7.7 | `src/data/itemsEncyclopedia.ts` (265 PR items, 100% bidirectional drops/steals) + `TOWN_SHOPS` (27 WOB & WOR shops w/ Edgar 50% discount) |
| **Bestiary (346 Entries)** | Sec 8.1 (1–262) + Sec 8.2 (263–346) | Sec 7.8 Checklist | `src/data/bestiary.ts` (all 346 entries: 262 normal + 84 bosses, 103 missable, 4 non-Veldt kill-on-sight) + cold-load `bestiaryMeta.ts` |
| **Achievements / Trophies (37 / 36)** | — | — | `src/data/achievementsAndEditions.ts` — 37 PS4/Steam trophies (`1P/4G/14S/18B = 1,350 pts`) & exact 36 Xbox (`1,000G`) + `EDITION_DELTAS` |

---

## 2. Verified Pixel Remaster Totals & Resolved Discrepancies

| Topic | Verified PR Ground Truth | Discrepancy Resolved |
| --- | --- | --- |
| **Bestiary Total** | **346 entries** (`#001 Guard` through `#346 Kefka`: `262` normal + `84` bosses) | Not 315, 319, or 320 (`#320` is Hidon's add `Erebus`). Multipart bosses (`Ymir`, `Angler Whelk`, 4 `Tentacles`, `Statue of the Gods A–I`) are distinct entries. |
| **Missable Bestiary & Non-Veldt Kill-on-Sight** | **103** one-run missables; **4** must be killed on sight because they never appear on the Veldt: **`#047 Apparition`**, **`#048 Siegfried (Phantom Train)`**, **`#093 Mega Armor`**, **`#113 Naude`**. | Plus **`#238 Siegfried (Coliseum)`** requires wagering a `Megalixir` and *defeating* him (other Coliseum opponents do not register Bestiary); **`#195 Zone Eater`** should be killed once first, then inhaled on a second encounter. |
| **Treasure Chests** | **214 total** (**88** permanently missable across 17 areas). Checkpoints: **118/214** pre-Floating Continent, **122/214** end of WOB, **198/214** pre-Kefka's Tower, **214/214** final. | Includes Narshe's 10th **empty** Warehouse chest unlocked during the Lone Wolf chase (`77/214`). All 214 must be opened on **one single save file**. |
| **Hidden Items** | **50 total** (**16** permanently missable across 5 areas). Checkpoints: **45/50** pre-Floating Continent, **50/50** after Ancient Castle's `X-Ether` (0 in Kefka's Tower). | Thamasa has **6** total hidden items: **5** outdoor WOB-only pots (missable) + `Memento Ring` in Strago's house (revisitable in WOR). |
| **WOB -> WOR Chest Upgrade Traps & Figaro Correction** | Leaving upgrading containers closed in WOB (`Narshe Mines` 3 chests -> `Guard Bracelet`, `Elixir`, `Ribbon`; `South Figaro Cave` 3 chests -> `Hi-Ether`, `X-Potion`, `Hero's Ring`; `South Figaro Town` 7 barrels) **does NOT hurt `214/214` or `50/50`** (PR tracks container ID). | **Figaro Castle has NO upgrading chests!** It has 4 accessible WOB chests (`4/9`) plus 5 new WOR Basement chests (`9/9`). Open all 4 WOB chests immediately. |
| **Imperial Banquet Rewards & 49-Pt Dialogue (Max 93 pts)** | **44 pts** (24 soldiers + 4 fights in 4 min; western exterior palace ramparts Magitek soldier is the **ONLY** non-Veldt spawn of **`#093 Mega Armor`**!) + **49 pts** dinner: `+5` *"To our homelands"*, `+5` *"Leave him in jail"*, `+5` *"That was inexcusable"*, `+5` *"Celes is one of us!"*, `+6` all 3 questions once without repeats, `+5` *"They have gone a bit too far…"*, `+5` naming your first question, `+5` defeating `#092 Imperial Elite` guards in the 2-min break (break itself = 0 pts), `+5` *"That your war is truly over"*, `+3` *"Yes"* first prompt to board ship. Thresholds: `0+` South Figaro · `50+` Doma · **`67+` Armory (12m ch + `Flametongue`)** · **`77+` `Tintinnabulum`** · **`90+` `Ward Bangle`**. | Fixed broken dinner point weights, removed false claim that `#093 Mega Armor` spawns during the 2-min dinner break, and corrected the 5 Imperial Palace chests (looted post-banquet) to **`Alarm Earring`, `X-Potion`, `Ether`, `Gale Hairpin`, `Holy Water`**. `Peace Ring` is not a banquet reward. |
| **Complete 252 Pixel Remaster Gau Rages (`ragesEncyclopedia.ts`)** | **Exact 252 learnable Rages** in in-game menu order (`#001 Guard`–`#252 Io`), **75% Special / 25% Attack** PR proc (0 MP), **4 Non-Bestiary Rage-only traps** (`Doberman`, `Darkside`, `Specter`, `Eukaryote`), **9 Starting Rages**, **20 Top Meta**, **6 Boss Rages** (incl. Undead `#304 Behemoth King` on Veldt T54), and **114 cutoff-gated missables** (`100` Act I/II incl. 4 Non-Bestiary & RNG-skippable Mine Cart `#084`/`#085` + Airship `#105`, plus `14` Act III: `3` Crumbling House, `3` Owzer paintings, `8` Dreamscape incl. `#208 Weredragon`; excludes revisitable Zozo `#062–#065`, South Figaro Secret Passage `#025–#026`, and 8 strictly scripted non-RNG story fights). | Reconciled `252` (4 unobtainable slots: `Siegfried`, `Typhon`, `Death Warden`, `Tonberries`; GBA Soul Shrine omitted in PR) and resolved cross-source special-skill discrepancies (`Cruller` = `Sticky Goo`, `Behemoth King` = `#304 Undead` on T54, `Medusa Chicken` = `Quake`, `Creature` = `Bio`, `Eukaryote` = `Fire`). Lazy-loaded in `encyclopedia-rages` chunk (`0 B` cold load). |
| **Solitary Island Cid Fish Respawn** | Cid starts at `120` HP (`-1 HP/sec` outside menus); `>=256` recovers, `<=30` alternate scene (zero trophy impact). Fast fish `+32`, Medium `+16`, Foul `-4`, Slow `-16`. **Walking off/onto the beach does NOT respawn fish — walk inside and speak to Cid without catching a fish to refresh shore spawns** (note: talking ticks decay, so feed fast fish immediately!). | Replaced false "leave/re-enter beach" tip across `walkthrough.ts` and `chestsDragonsColiseum.ts`. |
| **Edgar Slot-1 Leader Discount & Step 2 Prices** | Edgar's 50% Royal Discount at Figaro Castle and Act III South Figaro requires **Edgar in Slot 1 (visible party leader)**. On Step 2 Visit 1, Terra is locked as solo leader, so initial Figaro prices are full price (**`500g` `Noiseblaster` / `750g` `Bioblaster`**). | Corrected Step 2 inline shop prices and added Slot-1 leader requirement across `walkthrough.ts`, `espersMagicShops.ts`, `partyAndAbilities.ts`, `EspersMagicShopsView.tsx`, and `PartyAndAbilitiesView.tsx`. |
| **Terra Scenario & Battle for Narshe Bestiary Locations** | Terra's Scenario Narshe Mines West spawns **`#030 Valeor`** & **`#031 Wild Rat`** (stepping *off* the glowing light path triggers non-Bestiary Rage-only `Darkside`, `Specter`, `Eukaryote`); Locke's South Figaro basement secret passage spawns **`#025 Commander`** & **`#026 Vector Hound`**; Battle for Narshe missables **`#024 Heavy Armor`**, **`#053 Fidor`**, **`#054 Corporal`**, **`#055 Hunting Hound`** fight on **`Narshe Cliffs (Battle for Narshe)`**. | Fixed misassigned `#025`/`#026` on Step 4, moved `#030`/`#031` from Step 5 to Step 4, and renamed `"Esper Cave"` on `#024`, `#053–#055` in `bestiary.ts` to `"Narshe Cliffs (Battle for Narshe)"`. |
| **Official PR Item Spelling & Clean Stat Strings** | Official PR spelling is **`Molulu's Charm`** (`item-rel-molulus-charm`; `mololu`/`mololu's` retained as search typo aliases). All 265 `itemsEncyclopedia.ts` weapon/relic `stats` and `effect` strings use clean `·` / space delimiters. | Fixed `item-rel-mololus-charm` search/deep-link break and 10 glued stat strings (`Flametongue`, `Icebrand`, `Thunder Blade`, `Excalibur`, `Holy Lance`, `Dragon Claws`, `Thief's Bracer`, `Blizzard Orb`, `Berserker Ring`, `Barrier Ring`). |
| **`Magicite Completionist` (25/27 Threshold)** | PR has **27** Espers; `Odin -> Raiden` consumes `Odin` (max held = 26). Trophy unlocks at **25/27** — taking **`Ragnarok` Sword** (`-> Lightbringer`) leaves 25/27 and **still unlocks the trophy** provided you manually picked up **`Ifrit` & `Shiva`** in the Magitek Factory! | Resolved contradictory walkthrough callout claiming the Ragnarok Sword locked the trophy; confirmed across Vorxu Missables/Trophy Guide and PSNProfiles. |
| **PR v1.1.0+ Esper Stat Bonus Rebalance** | **`Odin` = `Speed +2`**, **`Raiden` = `Speed +2`**, **`Quetzalli` = `Speed +1`**, **`Alexander` = `Strength +2`**. | Launch-era guides (e.g., April 2022 `mynockx` v1.00) still list pre-patch bonuses (`Raiden` Strength +2). Upgrading `Odin -> Raiden` no longer sacrifices Speed growth! |
| **`Cursed Shield` -> `Paladin's Shield` PR Fixes** | Win **256 battles** (excluding Cultists' Tower, Coliseum, and Gau Leap skips). **Gogo CAN now uncurse it in PR** (no Magic AP required), and bearer does not need to survive the battle. | Teaches `Ultima ×1`, making the `Ragnarok` Sword choice even stronger without giving up `Ultima`. |
| **`Master Gambler` (`7-7-7` vs `7-7-BAR`)** | **ONLY `7-7-7` (Enemy `Joker's Death`) unlocks `Master Gambler`.** Auto-Battle odds: **`~1/512` (`0.195%`)** for `7-7-7` vs. **`~1/16` (`6.06%`)** for party-wiping **`7-7-BAR`** (does NOT count!). | Manual Pause-Buffer on `Chocobo` (Reels 1–2) and `Bahamut` (Reel 3) is far faster and avoids constant `7-7-BAR` wipes. |
| **Mog's `Water Harmony` & `Snowman Rondo`** | Official PR names: **`Water Harmony`** (SNES: `Water Rondo`, **WOB-ONLY permanently missable** because GBA `Leviathan` was removed!) and **`Snowman Rondo`** (SNES: `Snowman Jazz`, WOR Narshe Cliffs). | `Black Belt` + `Dance` counter-attack interaction differs across community patch notes (FF Wiki vs. Vorxu) and is flagged as patch-dependent rather than relied on for core strategies. |
| **GBA Advance Exclusions** | **ZERO GBA Advance content exists in PR:** No `Dragons' Den`, no `Soul Shrine` (128-battle Bestiary refight gauntlet), no `Kaiser Dragon` / `Omega Weapon`, no 4 bonus Espers (`Leviathan`, `Gilgamesh`, `Cactuar/Gigantuar`, `Diabolos`), and none of the 14 GBA ultimate weapons (`Apocalypse`, `Zwill Crossblade`, `Save the Queen`, `Longinus`, `Godhand`, `Oborozuki`, `Zanmato`, `Final Trump`, `Gungnir`, `Stardust Rod`, `Angel Brush`, `Scorpion Tail`, `Dueling Mask`, `Bone Wrist`). | Documented cleanly in `EDITION_DELTAS` with `spoilerSafe` masking via `spoilerGbaAdvance`. |

---

## 3. Authoritative Source URLs Verified

- **GameFAQs PR Hub:** `https://gamefaqs.gamespot.com/pc/323473-final-fantasy-vi-pixel-remaster/faqs`
- **`mynockx` FF6 PR 100% Guide (FAQ #79876):** `https://gamefaqs.gamespot.com/pc/323473-final-fantasy-vi-pixel-remaster/faqs/79876`
- **`bover_87` FF6 PR 100% Guide (FAQ #79866):** `https://gamefaqs.gamespot.com/pc/323473-final-fantasy-vi-pixel-remaster/faqs/79866`
- **`Djibriel` FF6 Advance Reference (FAQ #51030):** `https://gamefaqs.gamespot.com/gba/930370-final-fantasy-vi-advance/faqs/51030`
- **Vorxu FF6 Pixel Remaster Database:**
  - `https://vorxu.com/final-fantasy-6-pixel-remaster/bestiary`
  - `https://vorxu.com/final-fantasy-6-pixel-remaster/missables`
  - `https://vorxu.com/final-fantasy-6-pixel-remaster/walkthrough`
  - `https://vorxu.com/final-fantasy-6-pixel-remaster/espers`, `/magic`, `/lores`, `/dances`, `/rages`, `/slots`
  - `https://vorxu.com/final-fantasy-6-pixel-remaster/weapons`, `/armor`, `/relics`, `/items`, `/shops`, `/trophy-guide`
- **Jinsoku FF6 Pixel Remaster Database (EN):**
  - `https://jinsoku.net/ff6/en/monster/bestiary.html`
  - `https://jinsoku.net/ff6/en/monster/veldt.html`
  - `https://jinsoku.net/ff6/en/item/shop_list.html`
  - `https://jinsoku.net/ff6/en/item/colosseum.html`
  - `https://jinsoku.net/ff6/en/magic/magicite.html`
- **PSNProfiles FF6 PR Trophy Guide & 100% Walkthrough:**
  - `https://psnprofiles.com/guide/16584-final-fantasy-vi-trophy-guide`
  - `https://psnprofiles.com/guide/16585-final-fantasy-vi-pixel-remaster-walkthrough`
  - `https://psnprofiles.com/trophies/21824-final-fantasy-vi`
- **TrueAchievements Xbox Gamerscore List (36 Achievements / 1,000G):**
  - `https://www.trueachievements.com/game/FINAL-FANTASY-VI/achievements`
  - `https://www.trueachievements.com/news/final-fantasy-pixel-remaster-xbox-achievements`
- **Final Fantasy Wiki (Pixel Remaster Bestiary & Version Differences):**
  - `https://finalfantasywiki.com/wiki/Final_Fantasy_VI_bestiary_(Pixel_Remaster)`
  - `https://finalfantasy.fandom.com/wiki/Final_Fantasy_VI_version_differences`
- **GCGX JP FF6 Pixel Remaster Datamine:**
  - `https://gcgx.games/ff6/re/monster`, `/re/shop`, `/re/shop2`, `/re/trophy.html`, `/re/update`, `/chest`, `/8dragons.html`
