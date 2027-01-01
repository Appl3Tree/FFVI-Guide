import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Package,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../../data/achievementsAndEditions';
import { BESTIARY_COUNT, BESTIARY_SUMMARY_ROWS } from '../../data/bestiaryMeta';
import { CHEST_LOCATIONS, LEGENDARY_DRAGONS } from '../../data/chestsDragonsColiseum';
import { ESPERS, MAGIC_SPELLS } from '../../data/espersMagicShops';
import { PARTY_CHARACTERS } from '../../data/partyAndAbilities';
import { PLAYSTYLE_META, evaluateGate, getPlaystyleSummary } from '../../data/progressIds';
import {
  TOTAL_CHESTS,
  TOTAL_HIDDEN_ITEMS,
  TOTAL_MISSABLE_CHESTS,
  TOTAL_MISSABLE_HIDDEN,
  WALKTHROUGH_STEPS,
} from '../../data/walkthrough';
import type { ActiveView, EraTag, GuidePlatform, PlaystyleMode } from '../../types/guide';
import { BalanceToRuinRouteSchematic } from '../ui/BalanceToRuinRouteSchematic';
import { MagitekOperaCrest } from '../ui/MagitekOperaCrest';
import { PlaystyleSelect } from '../ui/PlaystyleSelect';
import { SpoilerText } from '../ui/SpoilerText';

interface OperaHubViewProps {
  checked: Record<string, boolean>;
  playstyle: PlaystyleMode;
  spoilerSafe: boolean;
  platform: GuidePlatform;
  onChangePlaystyle: (mode: PlaystyleMode) => void;
  onChangePlatform: (platform: GuidePlatform) => void;
  onNavigate: (view: ActiveView, targetId?: string) => void;
}

const ERA_ORDER: readonly {
  tag: EraTag;
  safeLabel: string;
  spoilerLabel: string;
  pillClass: string;
  safeDetail: string;
  spoilerDetail: string;
}[] = [
  {
    tag: 'wob-early',
    safeLabel: 'Act I Early (Narshe → Narshe Defense)',
    spoilerLabel: 'World of Balance · Early',
    pillClass: 'era-wob-early',
    safeDetail:
      'Narshe Prologue, Figaro Castle, Returners (Genji Glove choice), Imperial Camp, Phantom Train (#047/#048 non-Veldt!), Serpent Trench & Frozen Esper Defense.',
    spoilerDetail:
      'Narshe Prologue, Figaro Castle, Returners (Genji Glove choice), Imperial Camp, Phantom Train (#047/#048 non-Veldt!), Serpent Trench & Frozen Esper Defense.',
  },
  {
    tag: 'wob-late',
    safeLabel: 'Act I Late (Zozo → Floating Continent)',
    spoilerLabel: 'World of Balance · Late & Floating Continent',
    pillClass: 'era-wob-late',
    safeDetail:
      'Zozo Clock (6:10:50), Opera House, Magitek Factory (pick up Ifrit & Shiva!), Save Mog (Water Harmony!), Sealed Gate, 93-pt Banquet & Floating Continent cutoff.',
    spoilerDetail:
      'Zozo Clock (6:10:50), Opera House, Magitek Factory (pick up Ifrit & Shiva!), Save Mog (Water Harmony!), Sealed Gate, 93-pt Banquet, Air Force Bit & WAIT FOR SHADOW.',
  },
  {
    tag: 'wor',
    safeLabel: 'Act II (Reunion, Dragons & Side Quests)',
    spoilerLabel: 'World of Ruin (Reunion, 8 Dragons & Coliseum)',
    pillClass: 'era-wor',
    safeDetail:
      'Solitary Island, Tzen Crumbling House (8 missable chests), Darill Tomb, Phoenix Cave, Narshe Locks, Cyan Dreamscape (5 missable chests), Ancient Castle (Odin → Raiden), Cultists Tower & Coliseum.',
    spoilerDetail:
      'Cid Fish Survival, Tzen Crumbling House, Darill Tomb, Phoenix Cave, Paladin Shield (256 battles), Lightbringer vs Ragnarok, Cyan Dreamscape, Odin → Raiden & 6 Overworld Dragons.',
  },
  {
    tag: 'kefka-tower',
    safeLabel: 'Final Tower (3-Party Split & Finale)',
    spoilerLabel: "Kefka's Tower (3-Party Split & Finale)",
    pillClass: 'era-tower',
    safeDetail:
      '16 final chests, 44 Bestiary entries, 2 Legendary Dragons (→ Crusader), and Force Field Lore for Strago on the west-door route (normally Party 1).',
    spoilerDetail:
      '16 final chests (including two Ribbons), Gold & Skull Dragons (→ Crusader), Strago at the west door for Fiend’s Force Field, Warring Triad, Statue of the Gods & Kefka (#346).',
  },
];

export function OperaHubView({
  checked,
  playstyle,
  spoilerSafe,
  platform,
  onChangePlaystyle,
  onChangePlatform,
  onNavigate,
}: OperaHubViewProps) {
  const orderedSteps = useMemo(
    () => [...WALKTHROUGH_STEPS].sort((a, b) => a.order - b.order),
    [],
  );

  const activeSummary = useMemo(
    () => getPlaystyleSummary(playstyle, checked),
    [playstyle, checked],
  );

  const currentStep = useMemo(
    () => orderedSteps.find((s) => !checked[s.checkId]) ?? orderedSteps[orderedSteps.length - 1],
    [orderedSteps, checked],
  );

  const nextGate = useMemo(() => {
    for (const step of orderedSteps) {
      if (!step.gate) continue;
      const res = evaluateGate(step.gate, playstyle, checked);
      if (res.remainingIds.length > 0) {
        return {
          step,
          title: step.gate.title,
          remaining: res.remainingIds.length,
          isPermanentPonr: step.gate.isPermanentPonr,
        };
      }
    }
    return null;
  }, [orderedSteps, playstyle, checked]);

  const metrics = useMemo(() => {
    const stepsDone = orderedSteps.filter((s) => Boolean(checked[s.checkId])).length;
    const totalChests = CHEST_LOCATIONS.reduce((sum, loc) => sum + loc.chestCount, 0);
    const chestsDone = CHEST_LOCATIONS.reduce(
      (sum, loc) => sum + (checked[loc.id] ? loc.chestCount : 0),
      0,
    );
    const missableChestsTotal = CHEST_LOCATIONS.reduce(
      (sum, loc) => sum + loc.missableChestCount,
      0,
    );
    const missableChestsDone = CHEST_LOCATIONS.reduce(
      (sum, loc) => sum + (checked[loc.id] ? loc.missableChestCount : 0),
      0,
    );

    const totalHidden = CHEST_LOCATIONS.reduce((sum, loc) => sum + loc.hiddenItemCount, 0);
    const hiddenDone = CHEST_LOCATIONS.reduce(
      (sum, loc) => sum + (checked[loc.id] ? loc.hiddenItemCount : 0),
      0,
    );
    const missableHiddenTotal = CHEST_LOCATIONS.reduce(
      (sum, loc) => sum + loc.missableHiddenCount,
      0,
    );
    const missableHiddenDone = CHEST_LOCATIONS.reduce(
      (sum, loc) => sum + (checked[loc.id] ? loc.missableHiddenCount : 0),
      0,
    );

    const bestiaryDone = BESTIARY_SUMMARY_ROWS.filter(([, id]) => Boolean(checked[id])).length;
    const missableBestiary = BESTIARY_SUMMARY_ROWS.filter(([, , , isMissable]) => isMissable);
    const missableBestiaryDone = missableBestiary.filter(([, id]) => Boolean(checked[id])).length;
    const nonVeldtTotal = BESTIARY_SUMMARY_ROWS.filter(([, , , , isNonVeldt]) => isNonVeldt).length;

    const espersDone = ESPERS.filter((e) => Boolean(checked[e.checkId])).length;
    const spellsDone = MAGIC_SPELLS.filter((s) => Boolean(checked[s.id])).length;
    const heroesDone = PARTY_CHARACTERS.filter((c) => Boolean(checked[c.checkId])).length;
    const dragonsDone = LEGENDARY_DRAGONS.filter((d) => Boolean(checked[d.checkId])).length;
    const achievementsDone = ACHIEVEMENTS.filter((a) => Boolean(checked[a.checkId])).length;

    const waitForShadowDone = Boolean(checked['pickup-wait-for-shadow']);
    const waterHarmonyDone = Boolean(checked['dance-water-harmony']);
    const forceFieldDone = Boolean(checked['lore-force-field']);

    return {
      stepsDone,
      totalChests,
      chestsDone,
      missableChestsTotal,
      missableChestsDone,
      totalHidden,
      hiddenDone,
      missableHiddenTotal,
      missableHiddenDone,
      bestiaryDone,
      missableBestiaryTotal: missableBestiary.length,
      missableBestiaryDone,
      nonVeldtTotal,
      espersDone,
      spellsDone,
      heroesDone,
      dragonsDone,
      achievementsDone,
      waitForShadowDone,
      waterHarmonyDone,
      forceFieldDone,
    };
  }, [orderedSteps, checked]);

  const eraBreakdown = useMemo(() => {
    return ERA_ORDER.map((era) => {
      const stepsInEra = orderedSteps.filter((s) => s.eraTag === era.tag);
      const doneInEra = stepsInEra.filter((s) => Boolean(checked[s.checkId])).length;
      const chestsInEra = stepsInEra.reduce((sum, s) => sum + s.chestDelta, 0);
      const missableChestsInEra = stepsInEra.reduce((sum, s) => sum + s.missableChestCount, 0);
      const hiddenInEra = stepsInEra.reduce((sum, s) => sum + s.hiddenItemDelta, 0);
      return {
        ...era,
        stepsDone: doneInEra,
        stepsTotal: stepsInEra.length,
        chestsInEra,
        missableChestsInEra,
        hiddenInEra,
      };
    });
  }, [orderedSteps, checked]);

  const watchCards: readonly {
    key: string;
    title: string;
    done: number;
    total: number;
    detail: string;
    view: ActiveView;
    anchorId: string;
    progressClass: string;
    urgent: boolean;
  }[] = [
    {
      key: 'missable-chests',
      title: `Missable Chests (${TOTAL_MISSABLE_CHESTS}) & Hidden (${TOTAL_MISSABLE_HIDDEN})`,
      done: metrics.missableChestsDone + metrics.missableHiddenDone,
      total: metrics.missableChestsTotal + metrics.missableHiddenTotal,
      detail:
        'Sealed Gate (14 chests, 4 hidden items), Magitek Factory (12 chests), Observation Post (12 chests, 1 hidden item; 67+ Banquet points), Crumbling House (8 chests), Dreamscape (5 chests), and Floating Continent (4 chests). Leaving upgradeable chests for later does not affect the 214 chest or 50 hidden item totals.',
      view: 'chests',
      anchorId: 'missable-chests',
      progressClass: 'ff6-progress-crimson',
      urgent: true,
    },
    {
      key: 'missable-bestiary',
      title: `103 One-Run Missable Bestiary (+${metrics.nonVeldtTotal} Non-Veldt)`,
      done: metrics.missableBestiaryDone,
      total: metrics.missableBestiaryTotal,
      detail:
        'Kill on sight (NEVER on Veldt): #047 Apparition, #048 Train Siegfried, #093 Mega Armor & #113 Naude! Plus Air Force Bit (#292), Coliseum Siegfried (#238 Megalixir) & Zone Eater (#195 kill 1 first).',
      view: 'bestiary',
      anchorId: 'missable-bestiary',
      progressClass: 'ff6-progress-crimson',
      urgent: true,
    },
    {
      key: 'espers-magicite',
      title: '27 Espers (25/27 Trophy · Ifrit & Shiva!)',
      done: metrics.espersDone,
      total: ESPERS.length,
      detail:
        'Pick up Ifrit and Shiva in the Magitek Factory. In Pixel Remaster, both Odin and Raiden give Speed +2 and Alexander gives Strength +2. Choosing either the Ragnarok sword or magicite still reaches 25 of 27.',
      view: 'espers',
      anchorId: 'missable-espers',
      progressClass: 'ff6-progress-esper',
      urgent: true,
    },
    {
      key: 'eight-dragons',
      title: '8 Legendary Dragons (→ Crusader Esper)',
      done: metrics.dragonsDone,
      total: LEGENDARY_DRAGONS.length,
      detail: spoilerSafe
        ? '6 overworld dragons (Opera, Mt. Zozo, Phoenix Cave, Narshe, Ancient Castle, Cultists Tower) + 2 Final Tower dragons unlock Crusader (Meteor ×10, Meltdown ×1).'
        : "6 World of Ruin dragons (Opera, Mt. Zozo, Phoenix Cave, Narshe, Ancient Castle, Cultists' Tower) + Gold & Skull Dragons in Kefka's Tower unlock Crusader.",
      view: 'chests',
      anchorId: 'eight-dragons',
      progressClass: 'ff6-progress-brass',
      urgent: false,
    },
    {
      key: 'shadow-water-harmony',
      title: spoilerSafe
        ? 'Act I Cutoff Wait (0:05) & Water Harmony Dance'
        : 'Wait for Shadow (0:05) & Water Harmony',
      done: (metrics.waitForShadowDone ? 1 : 0) + (metrics.waterHarmonyDone ? 1 : 0),
      total: 2,
      detail: spoilerSafe
        ? 'Save Mog in Narshe and learn Water Harmony in the Serpent Trench or Lethe River before the Floating Continent. During the escape timer, choose "Wait" until 0:05 remains.'
        : 'Save Mog in Narshe and learn Water Harmony in Act I (the GBA sea-serpent battle was removed) before the Floating Continent. Choose "Wait" at the cliff edge until 0:05 remains so Shadow survives.',
      view: 'party',
      anchorId: 'dance-water-harmony',
      progressClass: 'ff6-progress-crimson',
      urgent: true,
    },
    {
      key: 'force-field-lore',
      title: 'Force Field Lore (Only Missable Lore)',
      done: metrics.forceFieldDone ? 1 : 0,
      total: 1,
      detail: spoilerSafe
        ? 'Force Field is the only permanently missable Lore. Send Strago through the Final Tower’s west door (normally Party 1) and wait for Fiend (#334) to cast it.'
        : "In Kefka's Tower, send Strago through the west door after the weight puzzle (normally Party 1). Wait for Fiend (#334) to cast Force Field before winning.",
      view: 'party',
      anchorId: 'lore-force-field',
      progressClass: 'ff6-progress-crimson',
      urgent: false,
    },
  ];

  const sectionCards = [
    {
      view: 'walkthrough' as const,
      title: 'Chronological Walkthrough',
      icon: Compass,
      count: `${metrics.stepsDone} / ${orderedSteps.length} stops`,
      value: metrics.stepsDone,
      max: orderedSteps.length,
      note: '24 chronological stops across Act I, the Floating Continent, Act II and the Final Tower, with cutoff reminders, the 93-point banquet, Zozo’s 6:10:50 clock, Cid’s recovery and the 3-party split.',
    },
    {
      view: 'chests' as const,
      title: `${TOTAL_CHESTS} Chests, 8 Dragons & Side Quests`,
      icon: Package,
      count: `${metrics.chestsDone}/${metrics.totalChests} chests · ${metrics.hiddenDone}/${metrics.totalHidden} hidden`,
      value: metrics.chestsDone + metrics.hiddenDone,
      max: metrics.totalChests + metrics.totalHidden,
      note: `All ${TOTAL_CHESTS} Pixel Remaster chests (${TOTAL_MISSABLE_CHESTS} missable), ${TOTAL_HIDDEN_ITEMS} hidden items (${TOTAL_MISSABLE_HIDDEN} missable), chests that upgrade later, 8 Legendary Dragons, Cursed Shield, Coliseum trades and the full item guide.`,
    },
    {
      view: 'party' as const,
      title: '14 Heroes & Skills',
      icon: Users,
      count: `${metrics.heroesDone} / ${PARTY_CHARACTERS.length} recruited`,
      value: metrics.heroesDone,
      max: PARTY_CHARACTERS.length,
      note: 'All 14 playable heroes with Pixel Remaster changes, plus 8 Blitzes, 8 Bushidos, 8 Tools, 24 Lores, 8 Dances, Setzer’s Slots (7-7-7) and all 252 Pixel Remaster Gau Rages.',
    },
    {
      view: 'espers' as const,
      title: '27 Espers, 54 Spells & Town Shops',
      icon: Sparkles,
      count: `${metrics.espersDone}/${ESPERS.length} Espers · ${metrics.spellsDone}/${MAGIC_SPELLS.length} Spells`,
      value: metrics.espersDone + metrics.spellsDone,
      max: ESPERS.length + MAGIC_SPELLS.length,
      note: spoilerSafe
        ? 'All 27 Pixel Remaster Espers with level-up bonuses, 54 White, Black and Grey spells with Terra and Celes’s natural levels, and every Act I and Act II town shop (Edgar gets 50% off when leading).'
        : 'All 27 Pixel Remaster Espers with level-up bonuses, 54 White, Black and Grey spells with Terra and Celes’s natural levels, and every World of Balance and World of Ruin town shop (Edgar gets 50% off when leading).',
    },
    {
      view: 'bestiary' as const,
      title: `${BESTIARY_COUNT} Bestiary Tracker`,
      icon: BookOpen,
      count: `${metrics.bestiaryDone} / ${BESTIARY_COUNT} logged`,
      value: metrics.bestiaryDone,
      max: BESTIARY_COUNT,
      note: 'Complete #001–#346 database (262 normal + 84 bosses), 103 one-run missables, 4 Non-Veldt kill-on-sight watch & #238/#195 rules.',
    },
    {
      view: 'achievements' as const,
      title: `${ACHIEVEMENTS.length} Trophies & Editions`,
      icon: Trophy,
      count: `${metrics.achievementsDone} / ${ACHIEVEMENTS.length} unlocked`,
      value: metrics.achievementsDone,
      max: ACHIEVEMENTS.length,
      note: '37 PlayStation/Steam trophies (1,350 points) and 36 Xbox achievements (1,000G), Master Gambler 7-7-7 tips, the 25-of-27 Esper rule and Pixel Remaster vs. GBA Advance differences.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Magitek Opera Command Window */}
      <section className="ff6-window overflow-hidden">
        <div className="ff6-window-header px-4 py-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <MagitekOperaCrest className="h-14 w-14 shrink-0" decorative={false} />
              <div className="space-y-1">
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-amber-200">
                  Final Fantasy VI · Zero-Missable 100% Companion
                </p>
                <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  Magitek Opera Hub
                </h1>
                <p className="max-w-2xl text-xs text-rose-100 sm:text-sm">
                  Focused on Pixel Remaster ({TOTAL_CHESTS} chests, {TOTAL_HIDDEN_ITEMS} hidden,{' '}
                  {BESTIARY_COUNT} Bestiary, 27 Espers, 54 spells, 14 heroes &amp;{' '}
                  {ACHIEVEMENTS.length} trophies) with clear notes on GBA Advance differences.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('walkthrough', currentStep?.id)}
                className="ff6-btn ff6-btn-primary"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>
                  {currentStep
                    ? `Resume Step #${String(currentStep.order).padStart(2, '0')}`
                    : 'Review Walkthrough'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <section aria-labelledby="hub-progress-heading" className="space-y-4 p-4 sm:p-5">
          <h2 id="hub-progress-heading" className="font-display text-base font-bold text-ink">
            Progress &amp; Next Cutoff
          </h2>
          <div className="grid gap-3 lg:grid-cols-3">
            {/* Active Playstyle Meter */}
            <div className="ff6-panel space-y-2 p-3.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-display font-bold uppercase tracking-wide text-brass">
                  {PLAYSTYLE_META[playstyle].shortLabel} Progress
                </span>
                <span className="font-mono font-bold text-ink">{activeSummary.percent}%</span>
              </div>
              <progress
                className="ff6-progress"
                value={activeSummary.done}
                max={Math.max(activeSummary.total, 1)}
                aria-label="Overall playstyle completion"
              />
              <p className="font-mono text-[11px] text-ink-muted">
                {activeSummary.done} / {activeSummary.total} checks cleared
              </p>
            </div>

            {/* Next Cutoff Card */}
            {nextGate ? (
              <div
                className={`flex flex-col justify-between gap-2 rounded-lg p-3.5 text-xs ${
                  nextGate.isPermanentPonr ? 'ff6-gate-cutoff' : 'ff6-gate-pending'
                }`}
              >
                <div className="space-y-0.5">
                  <p className="flex items-center gap-1.5 font-bold text-ink">
                    {nextGate.isPermanentPonr ? (
                      <AlertTriangle
                        className="h-4 w-4 shrink-0 text-rose-700 dark:text-rose-300"
                        aria-hidden="true"
                      />
                    ) : (
                      <ShieldAlert
                        className="h-4 w-4 shrink-0 text-amber-800 dark:text-amber-300"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {nextGate.isPermanentPonr ? 'Next Point of No Return' : 'Next Checklist'} ·{' '}
                      {nextGate.remaining} Remaining
                    </span>
                  </p>
                  <p className="text-ink-secondary">
                    Step #{String(nextGate.step.order).padStart(2, '0')}: {nextGate.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('walkthrough', nextGate.step.id)}
                  className="ff6-btn ff6-btn-primary self-start px-3 py-1 text-xs"
                >
                  <span>Open Checklist</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="ff6-gate-safe flex items-center gap-2.5 rounded-lg p-3.5 text-xs">
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-emerald-800 dark:text-emerald-300"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-bold text-ink">All Cutoff Checks Complete</p>
                  <p className="text-ink-secondary">
                    Zero open missable gates remain on your {PLAYSTYLE_META[playstyle].shortLabel}{' '}
                    track.
                  </p>
                </div>
              </div>
            )}

            {/* Edition Toggle */}
            <div className="ff6-panel flex flex-col justify-between gap-2 p-3.5 text-xs">
              <div>
                <p className="font-display font-bold uppercase tracking-wide text-brass">
                  Game Edition
                </p>
                <p className="mt-0.5 text-ink-secondary">
                  {platform === 'pixel-remaster'
                    ? 'Pixel Remaster (27 Espers, 346 Bestiary entries, Speed +2 on Odin and Raiden, no bonus dungeons).'
                    : 'GBA Advance notes highlighted (Dragons’ Den, Soul Shrine and 4 extra Espers are not in Pixel Remaster).'}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Guide edition focus">
                <button
                  type="button"
                  aria-pressed={platform === 'pixel-remaster'}
                  onClick={() => onChangePlatform('pixel-remaster')}
                  className={`ff6-btn px-2.5 py-1 text-xs ${platform === 'pixel-remaster' ? 'ff6-btn-velvet' : ''}`}
                >
                  Pixel Remaster
                </button>
                <button
                  type="button"
                  aria-pressed={platform === 'gba-advance'}
                  onClick={() => onChangePlatform('gba-advance')}
                  className={`ff6-btn px-2.5 py-1 text-xs ${platform === 'gba-advance' ? 'ff6-btn-velvet' : ''}`}
                >
                  GBA Advance Notes
                </button>
              </div>
            </div>
          </div>

          {/* Current Next Stop Banner */}
          {currentStep && (
            <div className="ff6-panel-muted flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="font-mono text-[11px] font-bold uppercase text-brass">
                  Active Route Stop #{String(currentStep.order).padStart(2, '0')} ·{' '}
                  {currentStep.location}
                </p>
                <p className="font-display text-sm font-bold text-ink">
                  <SpoilerText
                    safeText={currentStep.title}
                    spoilerText={currentStep.spoilerTitle}
                    spoilerSafe={spoilerSafe}
                  />
                </p>
                <p className="text-ink-secondary">{currentStep.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('walkthrough', currentStep.id)}
                className="ff6-btn ff6-btn-velvet shrink-0 text-xs"
              >
                <span>Open Step</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      </section>

      {/* Playstyle Mode Selector */}
      <section className="ff6-window space-y-3 p-4 sm:p-5" aria-label="Completion playstyle">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-ink">
            Select Completion Playstyle
          </h2>
          <span className="font-mono text-xs text-ink-muted">
            Sets your checklist and cutoff requirements
          </span>
        </div>
        <PlaystyleSelect
          value={playstyle}
          onChange={onChangePlaystyle}
          checked={checked}
          variant="cards"
          idPrefix="hub-playstyle"
        />
      </section>

      {/* Interactive 24-Stop Route */}
      <section
        className="ff6-window space-y-3 p-4 sm:p-5"
        aria-label="24-stop route and cutoffs"
      >
        <BalanceToRuinRouteSchematic
          steps={orderedSteps}
          checked={checked}
          activeStepId={currentStep?.id}
          spoilerSafe={spoilerSafe}
          onSelectStep={(stepId) => onNavigate('walkthrough', stepId)}
        />
      </section>

      {/* Critical Missables Watch (6 Direct Jump Cards) */}
      <section className="ff6-window overflow-hidden" aria-label="Critical Missables Watch">
        <div className="ff6-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-amber-200" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-white">
              Critical Missables Watch &amp; One-Run Safeguards
            </h2>
          </div>
          <span className="font-mono text-[11px] text-amber-200">
            Click any card to jump directly to its tracker
          </span>
        </div>

        <div className="grid gap-3 p-4 md:grid-cols-2 lg:grid-cols-3 sm:p-5">
          {watchCards.map((card) => (
            <button
              key={card.key}
              type="button"
              onClick={() => onNavigate(card.view, card.anchorId)}
              className={`flex flex-col gap-2 rounded-lg p-3.5 text-left transition-colors ${
                card.urgent
                  ? 'ff6-gate-cutoff hover:border-amber-400'
                  : 'ff6-panel hover:border-rose-900 dark:hover:border-amber-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-ink">{card.title}</h3>
                <span className="shrink-0 font-mono text-xs font-bold text-ink">
                  {card.done}/{card.total}
                </span>
              </div>
              <progress
                className={`ff6-progress ff6-progress-sm ${card.progressClass}`}
                value={card.done}
                max={Math.max(card.total, 1)}
                aria-label={card.title}
              />
              <p className="text-xs leading-relaxed text-ink-secondary">{card.detail}</p>
              <span className="mt-auto inline-flex items-center gap-1 pt-1 text-xs font-semibold text-brass">
                <span>Open Tracker</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 4-Era Campaign Breakdown */}
      <section className="ff6-window p-4 sm:p-5" aria-label="Campaign era breakdown">
        <h2 className="font-display text-base font-bold text-ink">Campaign Progression by Era</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {eraBreakdown.map((era) => (
            <article key={era.tag} className="ff6-panel space-y-2 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`ff6-pill ${era.pillClass}`}>
                  {spoilerSafe ? era.safeLabel : era.spoilerLabel}
                </span>
                <span className="font-mono font-bold text-ink">
                  {era.stepsDone}/{era.stepsTotal} stops
                </span>
              </div>
              <progress
                className={`ff6-progress ff6-progress-sm ${era.stepsDone === era.stepsTotal ? 'ff6-progress-emerald' : ''}`}
                value={era.stepsDone}
                max={Math.max(era.stepsTotal, 1)}
                aria-label={spoilerSafe ? era.safeLabel : era.spoilerLabel}
              />
              <p className="leading-relaxed text-ink-secondary">
                {spoilerSafe ? era.safeDetail : era.spoilerDetail}
              </p>
              <p className="text-xs tabular-nums text-ink-muted">
                +{era.chestsInEra} chests · +{era.hiddenInEra} hidden items
                {era.missableChestsInEra > 0 && ` · ${era.missableChestsInEra} missable chests`}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* 6 Companion Guide Sections */}
      <section className="grid gap-3 md:grid-cols-2 lg:grid-cols-3" aria-label="Guide sections">
        {sectionCards.map((sec) => {
          const Icon = sec.icon;
          return (
            <button
              key={sec.view}
              type="button"
              onClick={() => onNavigate(sec.view)}
              className="ff6-window flex flex-col gap-2.5 p-4 text-left transition-colors hover:border-amber-500"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-ink">
                  <Icon className="h-4 w-4 text-brass" aria-hidden="true" />
                  <span>{sec.title}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              </div>
              <div className="text-xs font-medium tabular-nums text-ink-muted">{sec.count}</div>
              <progress
                className={`ff6-progress ff6-progress-sm ${sec.view === 'espers' ? 'ff6-progress-esper' : ''}`}
                value={sec.value}
                max={Math.max(sec.max, 1)}
                aria-label={sec.title}
              />
              <p className="text-xs leading-relaxed text-ink-secondary">{sec.note}</p>
            </button>
          );
        })}
      </section>

      {/* Optional GBA Advance Bonus Bridge (Zero impact on 610 Pixel Remaster IDs) */}
      <section
        className="ff6-window flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5"
        aria-label="Optional GBA Advance bonus postgame guide"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="ff6-pill recovery-gba">GBA Advance Only</span>
            <h2 className="font-display text-sm font-bold text-ink">
              Optional GBA Advance Bonus Postgame Guide
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary">
            Playing GBA Advance or the discontinued 2014/2015 port? Open the separate bonus guide for the 4 extra Espers, 3-party Dragons’ Den, 8 upgraded Dragons &amp; 2 superbosses, and the 128-battle Soul Shrine. Playing Pixel Remaster? You can skip this section completely.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('gba-bonus')}
          className="ff6-btn ff6-btn-velvet text-xs"
        >
          <span>Open GBA Bonus Guide</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
