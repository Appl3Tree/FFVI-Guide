import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import type { DocumentData, FieldValue } from 'firebase/firestore/lite';
import {
  firebaseEnabled,
  GUIDE_SLUG,
  loadFirebaseClients,
  type FirebaseClients,
} from '../lib/firebase';
import {
  clearLocalState,
  createDefaultState,
  getScopedStorageKey,
  hasLocalStateRecord,
  isPlainRecord,
  isSafeCheckedKey,
  loadLocalState,
  MAX_CHECKED_KEYS,
  sanitizeNotes,
  sanitizePreferences,
  sanitizeState,
  saveLocalState,
  STORAGE_KEY,
  THEME_MIRROR_KEY,
} from '../lib/storage';
import {
  buildSyncConflict,
  drainSingleFlightWrites,
  hashState,
  hasMeaningfulProgress,
  isSameProgress,
  mergeStates,
  resolveInitialCloudLoad,
  runSessionScopedWrite,
  statesDiffer,
  type ConditionalWriteResult,
  type WriteSessionOwner,
} from '../lib/syncEngine';
import type {
  GuidePreferences,
  PersistedGuideState,
  SyncConflict,
  SyncStatus,
} from '../types/guide';

const SYNC_DEBOUNCE_MS = 800;
const CLOUD_SESSION_HINT_KEY = 'ff6Guide.cloudSessionHint.v1';

const MAX_VALID_TIMESTAMP_MS = 8_640_000_000_000_000;

function readCloudSessionHint(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(CLOUD_SESSION_HINT_KEY);
  } catch {
    return null;
  }
}

function writeCloudSessionHint(signedIn: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (signedIn) {
      window.localStorage.setItem(CLOUD_SESSION_HINT_KEY, '1');
    } else {
      window.localStorage.removeItem(CLOUD_SESSION_HINT_KEY);
    }
  } catch {
    // Ignore restricted storage access
  }
}

function hasOriginAuthArtifactInLocalStorage(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (
        key &&
        (key.startsWith('firebase:authUser:') ||
          key.includes(':uid:') ||
          key.includes(':user:') ||
          (key.endsWith('.cloudSessionHint.v1') &&
            window.localStorage.getItem(key) === '1'))
      ) {
        return true;
      }
    }
  } catch {
    // Ignore restricted storage access
  }
  return false;
}

async function shouldAutoBootFirebase(): Promise<boolean> {
  if (!firebaseEnabled) return false;
  if (readCloudSessionHint() === '1' || hasOriginAuthArtifactInLocalStorage()) {
    return true;
  }
  if (typeof indexedDB !== 'undefined') {
    if (typeof indexedDB.databases === 'function') {
      try {
        const dbs = await indexedDB.databases();
        return dbs.some((db) => db?.name === 'firebaseLocalStorageDb');
      } catch {
        return true;
      }
    }
    return true;
  }
  return false;
}

function toSafeTimestamp(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return null;
  }
  const floored = Math.floor(value);
  if (!Number.isSafeInteger(floored) || floored > MAX_VALID_TIMESTAMP_MS) {
    return null;
  }
  return floored;
}

export function extractUpdatedAt(raw: Record<string, unknown>): number {
  const ts = raw.updatedAt;
  if (
    typeof ts === 'object' &&
    ts !== null &&
    'toMillis' in ts &&
    typeof ts.toMillis === 'function'
  ) {
    const serverMs = toSafeTimestamp(ts.toMillis());
    if (serverMs !== null) {
      return serverMs;
    }
  }
  const clientMs = toSafeTimestamp(raw.clientUpdatedAt);
  if (clientMs !== null) {
    return clientMs;
  }
  return toSafeTimestamp(ts) ?? 0;
}

export function buildResetGuideState(
  prev: PersistedGuideState,
  now = Date.now(),
): PersistedGuideState {
  return sanitizeState({
    ...createDefaultState(),
    preferences: { ...prev.preferences },
    notes: prev.notes,
    updatedAt: now,
  });
}

function parseCloudDoc(data: DocumentData | undefined): PersistedGuideState {
  if (!isPlainRecord(data)) {
    return createDefaultState();
  }
  return sanitizeState({
    ...data,
    updatedAt: extractUpdatedAt(data),
  });
}

function toCloudPayload(
  state: PersistedGuideState,
  makeServerTimestamp: () => FieldValue,
) {
  const clean = sanitizeState(state);
  return {
    schemaVersion: clean.schemaVersion,
    guideSlug: clean.guideSlug,
    checked: clean.checked,
    preferences: clean.preferences,
    notes: clean.notes,
    clientUpdatedAt: clean.updatedAt,
    updatedAt: makeServerTimestamp(),
  };
}

function getErrorCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return String(err.code ?? '');
  }
  return '';
}

function formatAuthError(err: unknown, fallback: string): string {
  switch (getErrorCode(err)) {
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Allow popups for this site and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in was canceled before completing.';
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password did not match an account.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Choose a stronger password with at least 6 characters.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a moment before trying again.';
    case 'auth/network-request-failed':
      return 'Could not reach the sign-in service. Check your connection and try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled right now.';
    default:
      return fallback;
  }
}

function formatSyncError(err: unknown, fallback: string): string {
  switch (getErrorCode(err)) {
    case 'permission-denied':
      return 'Could not sync your progress right now. Try signing in again or exporting a backup.';
    case 'unauthenticated':
      return 'Your session expired. Sign in again to resume cloud sync.';
    case 'unavailable':
    case 'deadline-exceeded':
      return 'Cloud sync is temporarily unavailable. Your progress is still saved on this device.';
    case 'resource-exhausted':
      return 'Cloud sync is temporarily busy. Your progress is still saved on this device.';
    case 'aborted':
    case 'failed-precondition':
      return 'Your progress was updated on another device. Try syncing again.';
    default:
      return fallback;
  }
}

async function writeCloudConditional(
  clients: FirebaseClients,
  uid: string,
  nextState: PersistedGuideState,
  expectedRemoteHash: string | null,
): Promise<ConditionalWriteResult> {
  const { db: firestore, firestoreModule } = clients;
  const docRef = firestoreModule.doc(firestore, 'users', uid, 'guides', GUIDE_SLUG);
  const nextHash = hashState(nextState);

  return firestoreModule.runTransaction(firestore, async (tx) => {
    const snap = await tx.get(docRef);
    const remoteState = snap.exists() ? parseCloudDoc(snap.data()) : null;
    const remoteHash = remoteState ? hashState(remoteState) : null;

    if (remoteHash !== expectedRemoteHash) {
      if (remoteState && statesDiffer(nextState, remoteState)) {
        return {
          status: 'conflict' as const,
          remoteState,
          remoteHash,
        };
      }
      if (remoteState) {
        return {
          status: 'already-synced' as const,
          remoteHash,
        };
      }
    }

    tx.set(docRef, toCloudPayload(nextState, firestoreModule.serverTimestamp));
    return {
      status: 'saved' as const,
      hash: nextHash,
    };
  });
}

function createThemeSeededDefaultState(): PersistedGuideState {
  const base = createDefaultState();
  if (typeof window === 'undefined') return base;
  try {
    const mirroredTheme = window.localStorage.getItem(THEME_MIRROR_KEY);
    if (mirroredTheme === 'light' || mirroredTheme === 'dark') {
      return {
        ...base,
        preferences: {
          ...base.preferences,
          theme: mirroredTheme,
        },
      };
    }
  } catch {
    // Ignore restricted storage access
  }
  return base;
}

export function useGuideProgress(): {
  state: PersistedGuideState;
  user: User | null;
  firebaseEnabled: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  conflict: SyncConflict | null;
  resetNonce: number;
  toggleChecked: (id: string, value?: boolean) => void;
  setManyChecked: (ids: readonly string[], value: boolean) => void;
  updatePreferences: (patch: Partial<GuidePreferences>) => void;
  updateNotes: (notes: string) => void;
  replaceState: (next: PersistedGuideState) => void;
  resetProgress: () => void;
  resolveConflict: (choice: 'local' | 'cloud' | 'merge') => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  createAccount: (email: string, password: string) => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  signOutUser: () => Promise<void>;
} {
  const [state, setState] = useState<PersistedGuideState>(() =>
    hasLocalStateRecord(null)
      ? loadLocalState(null)
      : createThemeSeededDefaultState(),
  );
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    firebaseEnabled ? 'signed-out' : 'local-only',
  );
  const [syncError, setSyncError] = useState<string | null>(null);
  const [conflict, setConflict] = useState<SyncConflict | null>(null);
  const [resetNonce, setResetNonce] = useState(0);

  const stateRef = useRef<PersistedGuideState>(state);
  const authGenRef = useRef(0);
  const activeUidRef = useRef<string | null>(null);
  const persistUidRef = useRef<string | null>(null);
  const cloudReadyRef = useRef(false);
  const lastSyncedHashRef = useRef<string | null>(null);
  const progressDirtyBeforeCloudLoadRef = useRef(false);
  const prefDirtyBeforeCloudLoadRef = useRef(false);
  const pendingGuestMigrationRef = useRef(false);
  const conflictRef = useRef<SyncConflict | null>(null);
  const conflictGenRef = useRef(0);
  const resolvingConflictRef = useRef(false);

  const debounceTimerRef = useRef<number | null>(null);
  const writeInFlightRef = useRef(false);
  const writePendingRef = useRef(false);
  const activeWritePromiseRef = useRef<Promise<void> | null>(null);
  const activeWriteOwnerRef = useRef<WriteSessionOwner | null>(null);
  const mountedRef = useRef(true);
  const authUnsubscribeRef = useRef<(() => void) | null>(null);
  const authBootPromiseRef = useRef<Promise<FirebaseClients | null> | null>(null);

  const clearDebounceTimer = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      if (typeof window !== 'undefined') {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = null;
    }
  }, []);

  const finishGuestMigration = useCallback(() => {
    if (!pendingGuestMigrationRef.current) return;
    pendingGuestMigrationRef.current = false;
    clearLocalState(null);
  }, []);

  const flushCloudWrite = useCallback(
    async (uid: string, gen: number): Promise<void> => {
      const canContinue = () =>
        firebaseEnabled &&
        Boolean(uid) &&
        gen === authGenRef.current &&
        activeUidRef.current === uid &&
        cloudReadyRef.current &&
        conflictRef.current === null;

      await runSessionScopedWrite(
        {
          inFlight: writeInFlightRef,
          pending: writePendingRef,
          activePromise: activeWritePromiseRef,
          activeOwner: activeWriteOwnerRef,
        },
        { uid, gen },
        canContinue,
        async () => {
          const clients = await loadFirebaseClients();
          if (!clients || !canContinue()) {
            return;
          }

          await drainSingleFlightWrites({
            canContinue,
            isStale: () =>
              gen !== authGenRef.current || activeUidRef.current !== uid,
            getState: () => stateRef.current,
            getLastSyncedHash: () => lastSyncedHashRef.current,
            setLastSyncedHash: (hash) => {
              lastSyncedHashRef.current = hash;
            },
            consumeWritePending: () => {
              writePendingRef.current = false;
            },
            isWritePending: () => writePendingRef.current,
            writeConditional: (snapshot, expectedRemoteHash) =>
              writeCloudConditional(clients, uid, snapshot, expectedRemoteHash),
            onSyncing: () => {
              setSyncStatus('syncing');
              setSyncError(null);
            },
            onSynced: () => {
              setSyncStatus('synced');
            },
            onConflict: (nextConflict) => {
              cloudReadyRef.current = false;
              conflictGenRef.current = gen;
              conflictRef.current = nextConflict;
              setConflict(nextConflict);
              setSyncStatus('conflict');
            },
            onError: (err) => {
              setSyncStatus('error');
              setSyncError(
                formatSyncError(
                  err,
                  'Could not save your progress to the cloud right now. Your progress is still saved on this device.',
                ),
              );
            },
          });
        },
      );
    },
    [],
  );

  const scheduleCloudSync = useCallback(() => {
    const uid = activeUidRef.current;
    if (
      !firebaseEnabled ||
      !uid ||
      !cloudReadyRef.current ||
      conflictRef.current !== null
    ) {
      return;
    }

    if (typeof window === 'undefined') return;
    const gen = authGenRef.current;
    clearDebounceTimer();
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      void flushCloudWrite(uid, gen);
    }, SYNC_DEBOUNCE_MS);
  }, [clearDebounceTimer, flushCloudWrite]);

  const commitLocalState = useCallback(
    (next: PersistedGuideState, kind: 'progress' | 'preferences' = 'progress') => {
      const clean = sanitizeState(next);
      stateRef.current = clean;
      setState(clean);
      saveLocalState(clean, persistUidRef.current);

      if (
        activeUidRef.current !== null &&
        !cloudReadyRef.current &&
        conflictRef.current === null
      ) {
        if (kind === 'preferences') {
          prefDirtyBeforeCloudLoadRef.current = true;
        } else {
          progressDirtyBeforeCloudLoadRef.current = true;
        }
      }

      scheduleCloudSync();
    },
    [scheduleCloudSync],
  );

  // Attach Firebase Auth listener lazily (auto-boots only for returning cloud sessions or on explicit sign-in).
  const ensureAuthListener = useCallback(async (): Promise<FirebaseClients | null> => {
    if (!firebaseEnabled) {
      return null;
    }

    if (!authBootPromiseRef.current) {
      authBootPromiseRef.current = loadFirebaseClients()
        .then((clients) => {
          if (!mountedRef.current) {
            return null;
          }
          if (!clients) {
            setSyncStatus('local-only');
            return null;
          }

          if (!authUnsubscribeRef.current) {
            const { auth, db: firestore, authModule, firestoreModule } = clients;

            authUnsubscribeRef.current = authModule.onAuthStateChanged(
              auth,
              (nextUser) => {
                const gen = ++authGenRef.current;
                clearDebounceTimer();
                writePendingRef.current = false;
                conflictRef.current = null;
                setConflict(null);
                setSyncError(null);
                cloudReadyRef.current = false;
                lastSyncedHashRef.current = null;
                progressDirtyBeforeCloudLoadRef.current = false;
                prefDirtyBeforeCloudLoadRef.current = false;

                if (!nextUser) {
                  writeCloudSessionHint(false);
                  activeUidRef.current = null;
                  persistUidRef.current = null;
                  pendingGuestMigrationRef.current = false;
                  const guestState = hasLocalStateRecord(null)
                    ? loadLocalState(null)
                    : createThemeSeededDefaultState();
                  stateRef.current = guestState;
                  setUser(null);
                  setState(guestState);
                  setSyncStatus('signed-out');
                  return;
                }

                writeCloudSessionHint(true);
                const uid = nextUser.uid;
                const prevUid = activeUidRef.current;
                activeUidRef.current = uid;
                setUser(nextUser);
                setSyncStatus('syncing');

                const hasUidRecord = hasLocalStateRecord(uid);
                const uidCachedState = hasUidRecord
                  ? loadLocalState(uid)
                  : createThemeSeededDefaultState();
                const guestSnapshot =
                  prevUid === null ? stateRef.current : createDefaultState();
                const guestHasProgress = hasMeaningfulProgress(guestSnapshot);
                const isGuestMigration =
                  prevUid === null && !hasUidRecord && guestHasProgress;
                const localCandidate = hasUidRecord
                  ? uidCachedState
                  : isGuestMigration
                    ? guestSnapshot
                    : uidCachedState;

                pendingGuestMigrationRef.current = isGuestMigration;
                persistUidRef.current = isGuestMigration ? null : uid;
                stateRef.current = localCandidate;
                setState(localCandidate);

                const loadCloud = async () => {
                  try {
                    const docRef = firestoreModule.doc(
                      firestore,
                      'users',
                      uid,
                      'guides',
                      GUIDE_SLUG,
                    );
                    const snap = await firestoreModule.getDoc(docRef);
                    if (
                      gen !== authGenRef.current ||
                      activeUidRef.current !== uid
                    ) {
                      return;
                    }

                    const localNow = stateRef.current;
                    const localHas = hasMeaningfulProgress(localNow);
                    const progressWasDirty = progressDirtyBeforeCloudLoadRef.current;
                    const prefWasDirty = prefDirtyBeforeCloudLoadRef.current;
                    progressDirtyBeforeCloudLoadRef.current = false;
                    prefDirtyBeforeCloudLoadRef.current = false;

                    if (!snap.exists()) {
                      lastSyncedHashRef.current = null;
                      persistUidRef.current = uid;
                      finishGuestMigration();
                      saveLocalState(localNow, uid);
                      cloudReadyRef.current = true;

                      if (localHas || hasUidRecord || progressWasDirty || prefWasDirty) {
                        await flushCloudWrite(uid, gen);
                      } else {
                        setSyncStatus('synced');
                      }
                      return;
                    }

                    const cloudState = parseCloudDoc(snap.data());
                    const cloudHash = hashState(cloudState);
                    lastSyncedHashRef.current = cloudHash;

                    const resolution = resolveInitialCloudLoad(
                      localNow,
                      cloudState,
                      progressWasDirty,
                      prefWasDirty,
                      hasUidRecord,
                    );

                    if (resolution.action === 'adopt-cloud') {
                      persistUidRef.current = uid;
                      finishGuestMigration();
                      stateRef.current = resolution.nextState;
                      saveLocalState(resolution.nextState, uid);
                      setState(resolution.nextState);
                      cloudReadyRef.current = true;
                      setSyncStatus('synced');
                      return;
                    }

                    if (
                      resolution.action === 'adopt-and-push' ||
                      resolution.action === 'push-local'
                    ) {
                      persistUidRef.current = uid;
                      finishGuestMigration();
                      stateRef.current = resolution.nextState;
                      saveLocalState(resolution.nextState, uid);
                      setState(resolution.nextState);
                      cloudReadyRef.current = true;
                      await flushCloudWrite(uid, gen);
                      return;
                    }

                    cloudReadyRef.current = false;
                    conflictGenRef.current = gen;
                    conflictRef.current = resolution.conflict;
                    setConflict(resolution.conflict);
                    setSyncStatus('conflict');
                  } catch (err) {
                    if (
                      gen !== authGenRef.current ||
                      activeUidRef.current !== uid
                    ) {
                      return;
                    }
                    cloudReadyRef.current = false;
                    setSyncStatus('error');
                    setSyncError(
                      formatSyncError(
                        err,
                        'Could not reach cloud sync right now. Your progress is still saved on this device.',
                      ),
                    );
                  }
                };

                void loadCloud();
              },
            );
          }

          return clients;
        })
        .catch((err) => {
          authBootPromiseRef.current = null;
          throw err;
        });
    }

    return authBootPromiseRef.current;
  }, [clearDebounceTimer, finishGuestMigration, flushCloudWrite]);

  useEffect(() => {
    mountedRef.current = true;
    if (!firebaseEnabled) {
      setSyncStatus('local-only');
      return () => {
        mountedRef.current = false;
      };
    }

    void shouldAutoBootFirebase().then((shouldBoot) => {
      if (!shouldBoot || !mountedRef.current) return;
      return ensureAuthListener().catch((err) => {
        if (!mountedRef.current) return;
        setSyncStatus('error');
        setSyncError(
          formatSyncError(
            err,
            'Could not reach cloud sync right now. Your progress is still saved on this device.',
          ),
        );
      });
    });

    return () => {
      mountedRef.current = false;
      authGenRef.current += 1;
      clearDebounceTimer();
      authUnsubscribeRef.current?.();
      authUnsubscribeRef.current = null;
      authBootPromiseRef.current = null;
    };
  }, [clearDebounceTimer, ensureAuthListener]);

  // Cross-tab local storage synchronization for guide progress only (never touches companion store).
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.addEventListener !== 'function'
    ) {
      return;
    }

    const onStorage = (event: StorageEvent) => {
      if (
        event.key === CLOUD_SESSION_HINT_KEY &&
        event.newValue === '1' &&
        firebaseEnabled &&
        !authUnsubscribeRef.current
      ) {
        void ensureAuthListener().catch(() => undefined);
        return;
      }

      const targetKey = getScopedStorageKey(persistUidRef.current);
      const isMatchingGuestFallback =
        persistUidRef.current === null && event.key === STORAGE_KEY;
      if (event.key !== targetKey && !isMatchingGuestFallback) {
        return;
      }
      const reloaded = loadLocalState(persistUidRef.current);
      if (!statesDiffer(stateRef.current, reloaded)) return;
      stateRef.current = reloaded;
      setState(reloaded);
    };

    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
    };
  }, [ensureAuthListener]);

  const toggleChecked = useCallback(
    (id: string, value?: boolean) => {
      if (!isSafeCheckedKey(id)) return;
      const prev = stateRef.current;
      const currentlyChecked = Boolean(prev.checked[id]);
      const nextValue = value !== undefined ? Boolean(value) : !currentlyChecked;
      if (nextValue === currentlyChecked) return;

      const nextChecked: Record<string, boolean> = { ...prev.checked };
      if (nextValue) {
        if (Object.keys(nextChecked).length >= MAX_CHECKED_KEYS) return;
        nextChecked[id] = true;
      } else {
        delete nextChecked[id];
      }

      commitLocalState({
        ...prev,
        checked: nextChecked,
        updatedAt: Date.now(),
      });
    },
    [commitLocalState],
  );

  const setManyChecked = useCallback(
    (ids: readonly string[], value: boolean) => {
      const prev = stateRef.current;
      const nextChecked: Record<string, boolean> = { ...prev.checked };
      let changed = false;
      let count = Object.keys(nextChecked).length;

      for (const id of ids) {
        if (!isSafeCheckedKey(id)) continue;
        const currentlyChecked = Boolean(nextChecked[id]);
        if (value && !currentlyChecked) {
          if (count >= MAX_CHECKED_KEYS) break;
          nextChecked[id] = true;
          count += 1;
          changed = true;
        } else if (!value && currentlyChecked) {
          delete nextChecked[id];
          count -= 1;
          changed = true;
        }
      }

      if (!changed) return;

      commitLocalState({
        ...prev,
        checked: nextChecked,
        updatedAt: Date.now(),
      });
    },
    [commitLocalState],
  );

  const updatePreferences = useCallback(
    (patch: Partial<GuidePreferences>) => {
      const prev = stateRef.current;
      const nextPrefs = sanitizePreferences({
        ...prev.preferences,
        ...patch,
      });

      if (
        nextPrefs.theme === prev.preferences.theme &&
        nextPrefs.spoilerSafe === prev.preferences.spoilerSafe &&
        nextPrefs.platform === prev.preferences.platform
      ) {
        return;
      }

      commitLocalState(
        {
          ...prev,
          preferences: nextPrefs,
          updatedAt: Date.now(),
        },
        'preferences',
      );
    },
    [commitLocalState],
  );

  const updateNotes = useCallback(
    (notes: string) => {
      const prev = stateRef.current;
      const cleanNotes = sanitizeNotes(notes);
      if (cleanNotes === prev.notes) return;

      commitLocalState({
        ...prev,
        notes: cleanNotes,
        updatedAt: Date.now(),
      });
    },
    [commitLocalState],
  );

  const replaceState = useCallback(
    (next: PersistedGuideState) => {
      const clean = sanitizeState(next);
      commitLocalState({
        ...clean,
        updatedAt: Date.now(),
      });
    },
    [commitLocalState],
  );

  const resetProgress = useCallback(() => {
    const prev = stateRef.current;
    setResetNonce((prevNonce) => prevNonce + 1);
    commitLocalState(buildResetGuideState(prev));
  }, [commitLocalState]);

  const resolveConflict = useCallback(
    async (choice: 'local' | 'cloud' | 'merge'): Promise<void> => {
      const activeConflict = conflictRef.current;
      const uid = activeUidRef.current;
      const gen = authGenRef.current;

      if (
        !activeConflict ||
        !uid ||
        !firebaseEnabled ||
        resolvingConflictRef.current ||
        conflictGenRef.current !== gen
      ) {
        return;
      }

      resolvingConflictRef.current = true;
      clearDebounceTimer();

      try {
        if (choice === 'cloud') {
          const cloudChosen = sanitizeState(activeConflict.cloudState);
          persistUidRef.current = uid;
          finishGuestMigration();
          stateRef.current = cloudChosen;
          saveLocalState(cloudChosen, uid);
          setState(cloudChosen);
          lastSyncedHashRef.current = hashState(cloudChosen);
          conflictRef.current = null;
          setConflict(null);
          cloudReadyRef.current = true;
          setSyncError(null);
          setSyncStatus('synced');
          return;
        }

        const clients = await loadFirebaseClients();
        if (
          !clients ||
          gen !== authGenRef.current ||
          activeUidRef.current !== uid
        ) {
          return;
        }

        const chosenState =
          choice === 'merge'
            ? mergeStates(activeConflict.localState, activeConflict.cloudState)
            : sanitizeState({
                ...activeConflict.localState,
                updatedAt: Date.now(),
              });

        setSyncStatus('syncing');
        setSyncError(null);

        let result = await writeCloudConditional(
          clients,
          uid,
          chosenState,
          lastSyncedHashRef.current,
        );

        if (gen !== authGenRef.current || activeUidRef.current !== uid) {
          return;
        }

        if (
          result.status === 'conflict' &&
          result.remoteHash !== null &&
          isSameProgress(chosenState, result.remoteState)
        ) {
          lastSyncedHashRef.current = result.remoteHash;
          result = await writeCloudConditional(
            clients,
            uid,
            chosenState,
            result.remoteHash,
          );
          if (gen !== authGenRef.current || activeUidRef.current !== uid) {
            return;
          }
        }

        if (result.status === 'conflict') {
          lastSyncedHashRef.current = result.remoteHash;
          const refreshed = buildSyncConflict(chosenState, result.remoteState);
          conflictGenRef.current = gen;
          conflictRef.current = refreshed;
          setConflict(refreshed);
          setSyncStatus('conflict');
          return;
        }

        const syncedHash =
          result.status === 'saved' ? result.hash : result.remoteHash;

        persistUidRef.current = uid;
        finishGuestMigration();
        stateRef.current = chosenState;
        saveLocalState(chosenState, uid);
        setState(chosenState);
        lastSyncedHashRef.current = syncedHash;
        conflictRef.current = null;
        setConflict(null);
        cloudReadyRef.current = true;
        setSyncError(null);
        setSyncStatus('synced');
      } catch (err) {
        if (gen !== authGenRef.current || activeUidRef.current !== uid) {
          return;
        }
        setSyncStatus('error');
        setSyncError(
          formatSyncError(
            err,
            'Could not resolve the sync conflict right now. Please try again.',
          ),
        );
      } finally {
        resolvingConflictRef.current = false;
      }
    },
    [clearDebounceTimer, finishGuestMigration],
  );

  const requireClients = useCallback(async (): Promise<FirebaseClients> => {
    if (!firebaseEnabled) {
      const msg =
        'Cloud sync is not configured in this build. Your progress is saved on this device.';
      setSyncError(msg);
      throw new Error(msg);
    }
    try {
      const clients = await ensureAuthListener();
      if (!clients) {
        const msg =
          'Cloud sync is not configured in this build. Your progress is saved on this device.';
        setSyncError(msg);
        throw new Error(msg);
      }
      return clients;
    } catch (err) {
      const message = formatAuthError(
        err,
        'Could not reach the sign-in service. Check your connection and try again.',
      );
      setSyncError(message);
      throw new Error(message);
    }
  }, [ensureAuthListener]);

  const signInWithGoogle = useCallback(async (): Promise<void> => {
    const { auth: authClient, googleProvider: provider, authModule } =
      await requireClients();
    setSyncError(null);
    try {
      await authModule.signInWithPopup(authClient, provider);
    } catch (err) {
      const message = formatAuthError(
        err,
        'Could not complete Google sign-in. Please try again.',
      );
      setSyncError(message);
      throw new Error(message);
    }
  }, [requireClients]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<void> => {
      const { auth: authClient, authModule } = await requireClients();
      const trimmedEmail = email.trim();
      if (!trimmedEmail || !password) {
        const msg = 'Enter both your email address and password.';
        setSyncError(msg);
        throw new Error(msg);
      }
      setSyncError(null);
      try {
        await authModule.signInWithEmailAndPassword(
          authClient,
          trimmedEmail,
          password,
        );
      } catch (err) {
        const message = formatAuthError(
          err,
          'Could not sign in with that email and password.',
        );
        setSyncError(message);
        throw new Error(message);
      }
    },
    [requireClients],
  );

  const createAccount = useCallback(
    async (email: string, password: string): Promise<void> => {
      const { auth: authClient, authModule } = await requireClients();
      const trimmedEmail = email.trim();
      if (!trimmedEmail) {
        const msg = 'Enter a valid email address.';
        setSyncError(msg);
        throw new Error(msg);
      }
      if (password.length < 6) {
        const msg = 'Choose a password with at least 6 characters.';
        setSyncError(msg);
        throw new Error(msg);
      }
      setSyncError(null);
      try {
        await authModule.createUserWithEmailAndPassword(
          authClient,
          trimmedEmail,
          password,
        );
      } catch (err) {
        const message = formatAuthError(
          err,
          'Could not create your account right now. Please try again.',
        );
        setSyncError(message);
        throw new Error(message);
      }
    },
    [requireClients],
  );

  const sendResetEmail = useCallback(
    async (email: string): Promise<void> => {
      const { auth: authClient, authModule } = await requireClients();
      const trimmedEmail = email.trim();
      if (!trimmedEmail) {
        const msg = 'Enter the email address for your account.';
        setSyncError(msg);
        throw new Error(msg);
      }
      setSyncError(null);
      try {
        await authModule.sendPasswordResetEmail(authClient, trimmedEmail);
      } catch (err) {
        const message = formatAuthError(
          err,
          'Could not send a password reset email right now.',
        );
        setSyncError(message);
        throw new Error(message);
      }
    },
    [requireClients],
  );

  const signOutUser = useCallback(async (): Promise<void> => {
    if (!firebaseEnabled) return;
    clearDebounceTimer();
    const uid = activeUidRef.current;
    const gen = authGenRef.current;
    if (uid && cloudReadyRef.current && conflictRef.current === null) {
      await flushCloudWrite(uid, gen).catch(() => undefined);
    }
    const clients = await loadFirebaseClients().catch(() => null);
    if (!clients) return;
    try {
      await clients.authModule.signOut(clients.auth);
    } catch (err) {
      const message = formatAuthError(
        err,
        'Could not sign out right now. Please try again.',
      );
      setSyncError(message);
      throw new Error(message);
    }
  }, [clearDebounceTimer, flushCloudWrite]);

  return {
    state,
    user,
    firebaseEnabled,
    syncStatus,
    syncError,
    conflict,
    resetNonce,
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
  };
}
