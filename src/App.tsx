import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Cloud,
  CloudOff,
  Compass,
  Download,
  Eye,
  EyeOff,
  Home,
  Layers,
  Menu,
  Moon,
  Package,
  Search,
  ShieldAlert,
  Sparkles,
  Sun,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { ACHIEVEMENTS } from './data/achievementsAndEditions';
import { BESTIARY_COUNT, BESTIARY_SUMMARY_ROWS } from './data/bestiaryMeta';
import { CHEST_LOCATIONS } from './data/chestsDragonsColiseum';
import { ESPERS, MAGIC_SPELLS } from './data/espersMagicShops';
import { PARTY_CHARACTERS } from './data/partyAndAbilities';
import { PLAYSTYLE_META, evaluateGate, getPlaystyleSummary } from './data/progressIds';
import {
  TOTAL_CHESTS,
  TOTAL_HIDDEN_ITEMS,
  TOTAL_MISSABLE_CHESTS,
  WALKTHROUGH_STEPS,
} from './data/walkthrough';
import { useCompanion } from './hooks/useCompanion';
import { useGuideProgress } from './hooks/useGuideProgress';
import { useModalDialog } from './hooks/useModalDialog';
import { useWakeLock } from './hooks/useWakeLock';
import { getScrollBehavior } from './lib/scroll';
import { resolveSpoilerText } from './lib/spoiler';
import { THEME_MIRROR_KEY } from './lib/storage';
import type { ActiveView, SearchDocument } from './types/guide';
import { MagitekOperaCrest } from './components/ui/MagitekOperaCrest';
import { PlaystyleSelect } from './components/ui/PlaystyleSelect';
import { ViewBoundary } from './components/ui/ViewBoundary';
import { OperaHubView } from './components/views/OperaHubView';

const AuthSyncModal = lazy(() =>
  import('./components/ui/AuthSyncModal').then((m) => ({ default: m.AuthSyncModal })),
);
const BackupModal = lazy(() =>
  import('./components/ui/BackupModal').then((m) => ({ default: m.BackupModal })),
);
const CommandPalette = lazy(() =>
  import('./components/ui/CommandPalette').then((m) => ({ default: m.CommandPalette })),
);
const SyncConflictModal = lazy(() =>
  import('./components/ui/SyncConflictModal').then((m) => ({ default: m.SyncConflictModal })),
);
const WalkthroughView = lazy(() =>
  import('./components/views/WalkthroughView').then((m) => ({ default: m.WalkthroughView })),
);
const ChestsDragonsColiseumView = lazy(() =>
  import('./components/views/ChestsDragonsColiseumView').then((m) => ({
    default: m.ChestsDragonsColiseumView,
  })),
);
const PartyAndAbilitiesView = lazy(() =>
  import('./components/views/PartyAndAbilitiesView').then((m) => ({
    default: m.PartyAndAbilitiesView,
  })),
);
const EspersMagicShopsView = lazy(() =>
  import('./components/views/EspersMagicShopsView').then((m) => ({
    default: m.EspersMagicShopsView,
  })),
);
const BestiaryView = lazy(() =>
  import('./components/views/BestiaryView').then((m) => ({ default: m.BestiaryView })),
);
const AchievementsView = lazy(() =>
  import('./components/views/AchievementsView').then((m) => ({ default: m.AchievementsView })),
);
const GbaBonusView = lazy(() =>
  import('./components/views/GbaBonusView').then((m) => ({ default: m.GbaBonusView })),
);

const ALL_GUIDES_URL = 'https://appl3tree.github.io/FF-Guides/';

interface NavItem {
  id: ActiveView;
  label: string;
  badge: string;
}

export default function App() {
  const {
    state,
    user,
    firebaseEnabled,
    syncStatus,
    syncError,
    conflict,
    toggleChecked,
    setManyChecked,
    updatePreferences,
    updateNotes,
    replaceState,
    resetProgress,
    resolveConflict,
    signInWithGoogle,
    signInWithEmail,
    createAccount,
    sendResetEmail,
    signOutUser,
  } = useGuideProgress();

  const { companion, setPlaystyle, toggleFocusMode, publishTelemetry } = useCompanion();

  const [activeView, setActiveView] = useState<ActiveView>('operahub');
  const [highlightTarget, setHighlightTarget] = useState<{ id: string; nonce: number } | null>(
    null,
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [keepAwake, setKeepAwake] = useState(false);
  const [focusedStepId, setFocusedStepId] = useState<string | null>(null);
  const mobileDrawerRef = useRef<HTMLDivElement | null>(null);

  const wakeLock = useWakeLock(keepAwake);
  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);
  const toggleKeepAwake = useCallback(() => setKeepAwake((prev) => !prev), []);

  useModalDialog({
    open: mobileMenuOpen,
    containerRef: mobileDrawerRef,
    onClose: closeMobileMenu,
  });

  // Auto-close mobile drawer when viewport widens into desktop layout (>= 1024px)
  useEffect(() => {
    if (
      !mobileMenuOpen ||
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }
    const mql = window.matchMedia('(min-width: 1024px)');
    if (mql.matches) {
      setMobileMenuOpen(false);
      return;
    }
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setMobileMenuOpen(false);
      }
    };
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', handleChange);
      return () => mql.removeEventListener('change', handleChange);
    }
    mql.addListener(handleChange);
    return () => mql.removeListener(handleChange);
  }, [mobileMenuOpen]);

  const { theme, spoilerSafe, platform } = state.preferences;

  // Immediately close all sibling overlays when a SyncConflictModal opens so nothing can occlude it
  useEffect(() => {
    if (!conflict) return;
    setSearchOpen(false);
    setAuthModalOpen(false);
    setBackupModalOpen(false);
    setMobileMenuOpen(false);
  }, [conflict]);

  const openSearchModal = useCallback(() => {
    if (conflict) return;
    setAuthModalOpen(false);
    setBackupModalOpen(false);
    setMobileMenuOpen(false);
    setSearchOpen(true);
  }, [conflict]);

  const openBackupModal = useCallback(() => {
    if (conflict) return;
    setSearchOpen(false);
    setAuthModalOpen(false);
    setMobileMenuOpen(false);
    setBackupModalOpen(true);
  }, [conflict]);

  const openAuthModal = useCallback(() => {
    if (conflict) return;
    setSearchOpen(false);
    setBackupModalOpen(false);
    setMobileMenuOpen(false);
    setAuthModalOpen(true);
  }, [conflict]);

  const toggleMobileDrawer = useCallback(() => {
    if (conflict) return;
    setSearchOpen(false);
    setAuthModalOpen(false);
    setBackupModalOpen(false);
    setMobileMenuOpen((prev) => !prev);
  }, [conflict]);

  // App.tsx is the single owner of DOM theme class + FOUC pre-paint mirror
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.dataset.theme = 'light';
    } else {
      root.classList.add('dark');
      root.dataset.theme = 'dark';
    }
    try {
      localStorage.setItem(THEME_MIRROR_KEY, theme);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [theme]);

  // Global Ctrl/Cmd+K shortcut for Command Palette (guarded against SyncConflictModal & sibling modal stacking)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (conflict) return;
        setSearchOpen((prev) => {
          const next = !prev;
          if (next) {
            setAuthModalOpen(false);
            setBackupModalOpen(false);
            setMobileMenuOpen(false);
          }
          return next;
        });
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [conflict]);

  const orderedSteps = useMemo(
    () => [...WALKTHROUGH_STEPS].sort((a, b) => a.order - b.order),
    [],
  );

  const playstyleSummary = useMemo(
    () => getPlaystyleSummary(companion.playstyle, state.checked),
    [companion.playstyle, state.checked],
  );

  const currentStep = useMemo(
    () => orderedSteps.find((s) => !state.checked[s.checkId]) ?? null,
    [orderedSteps, state.checked],
  );

  const nextGate = useMemo(() => {
    for (const step of orderedSteps) {
      if (!step.gate) continue;
      const res = evaluateGate(step.gate, companion.playstyle, state.checked);
      if (res.remainingIds.length > 0) {
        return {
          stepId: step.id,
          stepOrder: step.order,
          title: resolveSpoilerText(
            step.gate.title,
            step.gate.spoilerTitle,
            spoilerSafe,
            false,
          ),
          remaining: res.remainingIds.length,
          isPermanentPonr: step.gate.isPermanentPonr,
        };
      }
    }
    return null;
  }, [orderedSteps, companion.playstyle, state.checked, spoilerSafe]);

  // Publish local-only companion telemetry for the FF-Guides Portal Hub (ff-guides:companion:ff6)
  useEffect(() => {
    const currentLabel = currentStep
      ? `Step #${String(currentStep.order).padStart(2, '0')} · ${currentStep.title}`
      : 'All 24 Walkthrough Stops Cleared';
    const nextCutoff = nextGate
      ? `${nextGate.title} (${nextGate.remaining} remaining)`
      : 'All cutoff checks complete';
    publishTelemetry(currentLabel, nextCutoff);
  }, [currentStep, nextGate, publishTelemetry]);

  const navItems: readonly NavItem[] = useMemo(() => {
    const stepsDone = orderedSteps.filter((s) => Boolean(state.checked[s.checkId])).length;
    const totalChests = CHEST_LOCATIONS.reduce((sum, loc) => sum + loc.chestCount, 0);
    const chestsDone = CHEST_LOCATIONS.reduce(
      (sum, loc) => sum + (state.checked[loc.id] ? loc.chestCount : 0),
      0,
    );
    const heroesDone = PARTY_CHARACTERS.filter((c) => Boolean(state.checked[c.checkId])).length;
    const espersDone = ESPERS.filter((e) => Boolean(state.checked[e.checkId])).length;
    const bestiaryDone = BESTIARY_SUMMARY_ROWS.filter(([, id]) =>
      Boolean(state.checked[id]),
    ).length;
    const trophiesDone = ACHIEVEMENTS.filter((a) => Boolean(state.checked[a.checkId])).length;

    return [
      { id: 'operahub', label: 'Magitek Opera Hub', badge: `${playstyleSummary.percent}%` },
      { id: 'walkthrough', label: 'Walkthrough', badge: `${stepsDone}/${orderedSteps.length}` },
      { id: 'chests', label: 'Chests & Side Quests', badge: `${chestsDone}/${totalChests}` },
      { id: 'party', label: '14 Heroes & Skills', badge: `${heroesDone}/${PARTY_CHARACTERS.length}` },
      { id: 'espers', label: '27 Espers & Shops', badge: `${espersDone}/${ESPERS.length}` },
      { id: 'bestiary', label: 'Bestiary', badge: `${bestiaryDone}/${BESTIARY_COUNT}` },
      {
        id: 'achievements',
        label: 'Trophies & Editions',
        badge: `${trophiesDone}/${ACHIEVEMENTS.length}`,
      },
      {
        id: 'gba-bonus',
        label: 'GBA Advance Bonus',
        badge: 'GBA',
      },
    ];
  }, [orderedSteps, state.checked, playstyleSummary.percent]);

  const navigateTo = useCallback((view: ActiveView, targetId?: string) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    if (targetId) {
      setHighlightTarget((prev) => ({ id: targetId, nonce: (prev?.nonce ?? 0) + 1 }));
    } else {
      setHighlightTarget(null);
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
    }
  }, []);

  const handleSearchSelect = useCallback(
    (item: SearchDocument) => {
      navigateTo(item.view, item.anchorId);
    },
    [navigateTo],
  );

  const handleJumpToStep = useCallback(
    (stepId: string) => {
      navigateTo('walkthrough', stepId);
    },
    [navigateTo],
  );

  const handleJumpToBestiary = useCallback(
    (no: string) => {
      navigateTo('bestiary', no);
    },
    [navigateTo],
  );

  function renderNavIcon(id: ActiveView) {
    switch (id) {
      case 'operahub':
        return <Home className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'walkthrough':
        return <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'chests':
        return <Package className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'party':
        return <Users className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'espers':
        return <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'bestiary':
        return <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'achievements':
        return <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'gba-bonus':
        return <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />;
    }
  }

  const syncBadgeLabel = useMemo(() => {
    if (!firebaseEnabled) return 'Saved Here';
    if (syncStatus === 'conflict') return 'Conflict';
    if (syncStatus === 'syncing') return 'Syncing';
    if (syncStatus === 'synced' && user) return 'Synced';
    if (syncStatus === 'error') return 'Can’t Sync';
    return 'Cloud Account';
  }, [firebaseEnabled, syncStatus, user]);

  const renderSidebar = (playstyleIdPrefix: string) => (
    <div className="space-y-4">
      {/* Companion Playstyle & Meter */}
      <div className="ff6-window space-y-3 p-3.5">
        <PlaystyleSelect
          value={companion.playstyle}
          onChange={setPlaystyle}
          variant="compact"
          idPrefix={playstyleIdPrefix}
        />
        <div className="space-y-1">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-ink-muted">{PLAYSTYLE_META[companion.playstyle].shortLabel}</span>
            <span className="font-bold text-ink">
              {playstyleSummary.done}/{playstyleSummary.total} ({playstyleSummary.percent}%)
            </span>
          </div>
          <progress
            className="ff6-progress"
            value={playstyleSummary.done}
            max={Math.max(playstyleSummary.total, 1)}
            aria-label="Sidebar playstyle progress"
          />
        </div>
      </div>

      {/* Main Magitek Opera Command Menu */}
      <nav aria-label="Guide sections" className="ff6-window p-2.5">
        <p className="px-2 pb-2 font-display text-[11px] font-bold uppercase tracking-widest text-brass">
          Guide Sections
        </p>
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`ff6-nav-item ${isActive ? 'ff6-nav-item-active' : ''}`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`w-3 font-mono text-xs font-bold ${
                        isActive ? 'text-brass' : 'opacity-0'
                      }`}
                    >
                      ▸
                    </span>
                    {renderNavIcon(item.id)}
                    <span>{item.label}</span>
                  </span>
                  <span className="rounded bg-rose-950/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-secondary dark:bg-amber-300/15 dark:text-amber-200">
                    {item.badge}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Next Cutoff */}
      {nextGate ? (
        <div
          className={`space-y-2 rounded-lg p-3 text-xs ${
            nextGate.isPermanentPonr ? 'ff6-gate-cutoff' : 'ff6-gate-pending'
          }`}
        >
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
            <span>{nextGate.isPermanentPonr ? 'Next One-Time Cutoff' : 'Next Checklist'}</span>
          </p>
          <p className="text-ink-secondary">
            Step #{String(nextGate.stepOrder).padStart(2, '0')}: {nextGate.title}
          </p>
          <button
            type="button"
            onClick={() => navigateTo('walkthrough', nextGate.stepId)}
            className="ff6-btn ff6-btn-primary w-full py-1.5 text-xs"
          >
            Jump ({nextGate.remaining} Remaining)
          </button>
        </div>
      ) : (
        <div className="ff6-gate-safe flex items-center gap-2 rounded-lg p-3 text-xs">
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-emerald-800 dark:text-emerald-300"
            aria-hidden="true"
          />
          <span className="font-semibold text-ink">All cutoff checks complete</span>
        </div>
      )}
    </div>
  );

  const viewTitleMap: Record<ActiveView, string> = {
    operahub: 'Magitek Opera Hub',
    walkthrough: 'Walkthrough',
    chests: `${TOTAL_CHESTS} Chests, ${TOTAL_HIDDEN_ITEMS} Hidden Items & Side Quests`,
    party: '14 Heroes & Skills',
    espers: '27 Espers, 54 Spells & Town Shops',
    bestiary: `${BESTIARY_COUNT} Bestiary Tracker`,
    achievements: `${ACHIEVEMENTS.length} Achievements & Edition Differences`,
    'gba-bonus': 'GBA Advance Bonus Postgame',
  };

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-amber-300 focus:px-3 focus:py-2 focus:text-sm focus:font-bold focus:text-slate-950"
      >
        Skip to main content
      </a>

      {/* Sticky Top Opera Velvet & Magitek Brass Command Rail */}
      <header className="ff6-opera-bar sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          {/* Left: Mobile drawer trigger + Portal Hub link + Crest & Brand */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              disabled={Boolean(conflict)}
              onClick={toggleMobileDrawer}
              className="ff6-rail-btn px-2 py-1.5 lg:hidden"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <a
              href={ALL_GUIDES_URL}
              rel="noopener noreferrer"
              className="ff6-rail-btn text-xs"
              title="See all Final Fantasy guides"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Guides</span>
            </a>

            <button
              type="button"
              onClick={() => navigateTo('operahub')}
              className="flex items-center gap-2 text-left"
              aria-label="Return to Final Fantasy VI Magitek Opera Hub"
            >
              <MagitekOperaCrest className="h-8 w-8 shrink-0" />
              <span className="hidden sm:block">
                <span className="block font-display text-sm font-bold leading-tight text-white">
                  Final Fantasy VI
                </span>
                <span className="block font-mono text-[10px] uppercase tracking-wider text-amber-200">
                  Magitek Opera · 100%
                </span>
              </span>
            </button>
          </div>

          {/* Right: Global Controls */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              disabled={Boolean(conflict)}
              onClick={openSearchModal}
              className="ff6-rail-btn"
              aria-label="Search entire guide (Ctrl+K)"
              title="Search entire guide (Ctrl+K / Cmd+K)"
            >
              <Search className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-100 md:inline">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              aria-pressed={spoilerSafe}
              onClick={() => updatePreferences({ spoilerSafe: !spoilerSafe })}
              className={`ff6-rail-btn ${spoilerSafe ? 'ff6-rail-btn-active' : ''}`}
              aria-label={
                spoilerSafe
                  ? 'Spoilers hidden. Show spoilers.'
                  : 'Spoilers shown. Hide spoilers.'
              }
              title={
                spoilerSafe
                  ? 'Show spoilers'
                  : 'Hide spoilers'
              }
            >
              {spoilerSafe ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {spoilerSafe ? 'Spoiler-Safe' : 'Spoilers On'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => updatePreferences({ theme: theme === 'dark' ? 'light' : 'dark' })}
              className="ff6-rail-btn"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={
                theme === 'dark'
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-rose-100" aria-hidden="true" />
              )}
              <span className="hidden xl:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>

            <button
              type="button"
              disabled={Boolean(conflict)}
              onClick={openBackupModal}
              className="ff6-rail-btn"
              aria-label="Backup, restore, and run notes"
              title="Backup, restore, and run notes"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Backup</span>
            </button>

            <button
              type="button"
              disabled={Boolean(conflict)}
              onClick={openAuthModal}
              className={`ff6-rail-btn ${
                syncStatus === 'conflict' || syncStatus === 'error'
                  ? 'ff6-rail-btn-active'
                  : ''
              }`}
              aria-label={
                firebaseEnabled
                  ? `Cloud account: ${syncBadgeLabel}`
                  : 'Progress saved on this device'
              }
              title={firebaseEnabled ? 'Cloud account' : 'Saved on this device'}
            >
              {firebaseEnabled ? (
                <Cloud className="h-3.5 w-3.5 text-rose-100" aria-hidden="true" />
              ) : (
                <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{syncBadgeLabel}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={closeMobileMenu}
          />
          <div
            ref={mobileDrawerRef}
            tabIndex={-1}
            className="relative z-10 flex h-full w-80 max-w-[88vw] flex-col overflow-y-auto bg-[var(--bg-canvas)] p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-sm font-bold text-ink">
                Guide Menu
              </span>
              <button
                type="button"
                onClick={closeMobileMenu}
                className="ff6-btn p-1.5"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {renderSidebar('drawer-playstyle')}
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-3 py-5 sm:px-5 lg:py-6">
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="sticky top-20 max-h-[calc(100vh-5.5rem)] overflow-y-auto pr-1">
            {renderSidebar('rail-playstyle')}
          </div>
        </aside>

        <main
          id="main-content"
          tabIndex={-1}
          className="min-w-0 flex-1 scroll-mt-36 sm:scroll-mt-24"
        >
          <ViewBoundary viewName={viewTitleMap[activeView]}>
            <Suspense
              fallback={
                <div className="ff6-window p-6 text-center font-mono text-xs text-ink-muted">
                  Loading guide section…
                </div>
              }
            >
              {activeView === 'operahub' && (
                <OperaHubView
                  checked={state.checked}
                  playstyle={companion.playstyle}
                  spoilerSafe={spoilerSafe}
                  platform={platform}
                  onChangePlaystyle={setPlaystyle}
                  onChangePlatform={(nextPlatform) =>
                    updatePreferences({ platform: nextPlatform })
                  }
                  onNavigate={navigateTo}
                />
              )}

              {activeView === 'walkthrough' && (
                <WalkthroughView
                  checked={state.checked}
                  playstyle={companion.playstyle}
                  focusMode={companion.focusMode}
                  spoilerSafe={spoilerSafe}
                  platform={platform}
                  highlightId={highlightTarget?.id ?? null}
                  highlightNonce={highlightTarget?.nonce ?? 0}
                  keepAwake={keepAwake}
                  wakeLock={wakeLock}
                  focusedStepId={focusedStepId}
                  onToggleKeepAwake={toggleKeepAwake}
                  onChangeFocusedStepId={setFocusedStepId}
                  onToggleChecked={toggleChecked}
                  onToggleFocusMode={toggleFocusMode}
                  onNavigate={navigateTo}
                />
              )}

              {activeView === 'chests' && (
                <ChestsDragonsColiseumView
                  checked={state.checked}
                  spoilerSafe={spoilerSafe}
                  highlightId={highlightTarget?.id ?? null}
                  highlightNonce={highlightTarget?.nonce ?? 0}
                  onToggleChecked={toggleChecked}
                  onJumpToStep={handleJumpToStep}
                  onJumpToBestiary={handleJumpToBestiary}
                />
              )}

              {activeView === 'party' && (
                <PartyAndAbilitiesView
                  checked={state.checked}
                  spoilerSafe={spoilerSafe}
                  platform={platform}
                  highlightId={highlightTarget?.id ?? null}
                  highlightNonce={highlightTarget?.nonce ?? 0}
                  onToggleChecked={toggleChecked}
                  onJumpToBestiary={handleJumpToBestiary}
                />
              )}

              {activeView === 'espers' && (
                <EspersMagicShopsView
                  checked={state.checked}
                  spoilerSafe={spoilerSafe}
                  platform={platform}
                  highlightId={highlightTarget?.id ?? null}
                  highlightNonce={highlightTarget?.nonce ?? 0}
                  onToggleChecked={toggleChecked}
                />
              )}

              {activeView === 'bestiary' && (
                <BestiaryView
                  checked={state.checked}
                  spoilerSafe={spoilerSafe}
                  highlightId={highlightTarget?.id ?? null}
                  highlightNonce={highlightTarget?.nonce ?? 0}
                  onToggleChecked={toggleChecked}
                  onSetManyChecked={setManyChecked}
                />
              )}

              {activeView === 'achievements' && (
                <AchievementsView
                  checked={state.checked}
                  spoilerSafe={spoilerSafe}
                  platform={platform}
                  highlightId={highlightTarget?.id ?? null}
                  highlightNonce={highlightTarget?.nonce ?? 0}
                  onToggleChecked={toggleChecked}
                  onChangePlatform={(nextPlatform) =>
                    updatePreferences({ platform: nextPlatform })
                  }
                  onNavigate={navigateTo}
                />
              )}

              {activeView === 'gba-bonus' && (
                <GbaBonusView
                  spoilerSafe={spoilerSafe}
                  sessionUid={user?.uid ?? null}
                  highlightId={highlightTarget?.id ?? null}
                  highlightNonce={highlightTarget?.nonce ?? 0}
                />
              )}
            </Suspense>
          </ViewBoundary>
        </main>
      </div>

      {/* Footer */}
      <footer className="mt-8 border-t ff6-divider py-4 text-center text-xs text-ink-muted">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4">
          <span>
            Final Fantasy VI · Magitek Opera 100% Companion · Pixel Remaster ({TOTAL_CHESTS} Chests
            · {TOTAL_MISSABLE_CHESTS} Missable · {TOTAL_HIDDEN_ITEMS} Hidden · {BESTIARY_COUNT}{' '}
            Bestiary · {PARTY_CHARACTERS.length} Heroes · {ESPERS.length} Espers ·{' '}
            {MAGIC_SPELLS.length} Spells · {ACHIEVEMENTS.length} Trophies)
          </span>
          <a
            href={ALL_GUIDES_URL}
            rel="noopener noreferrer"
            className="font-semibold text-brass underline-offset-2 hover:underline"
          >
            &larr; All Final Fantasy Guides
          </a>
        </div>
      </footer>

      {/* Modals */}
      <Suspense fallback={null}>
        {searchOpen && (
          <CommandPalette
            open={searchOpen}
            spoilerSafe={spoilerSafe}
            onClose={() => setSearchOpen(false)}
            onSelect={handleSearchSelect}
          />
        )}

        {authModalOpen && (
          <AuthSyncModal
            open={authModalOpen}
            onClose={() => setAuthModalOpen(false)}
            user={user}
            firebaseEnabled={firebaseEnabled}
            syncStatus={syncStatus}
            syncError={syncError}
            onSignInGoogle={signInWithGoogle}
            onSignInEmail={signInWithEmail}
            onCreateAccount={createAccount}
            onSendReset={sendResetEmail}
            onSignOut={signOutUser}
          />
        )}

        {backupModalOpen && (
          <BackupModal
            open={backupModalOpen}
            sessionUid={user?.uid ?? null}
            state={state}
            onClose={() => setBackupModalOpen(false)}
            onReplaceState={replaceState}
            onUpdateNotes={updateNotes}
            onResetProgress={resetProgress}
          />
        )}

        {conflict && (
          <SyncConflictModal
            conflict={conflict}
            spoilerSafe={spoilerSafe}
            onResolve={resolveConflict}
          />
        )}
      </Suspense>
    </div>
  );
}
