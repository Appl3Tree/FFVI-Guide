import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Copy, Download, FileUp, RotateCcw, StickyNote, X } from 'lucide-react';
import { useModalDialog } from '../../hooks/useModalDialog';
import {
  MAX_BACKUP_BYTES,
  MAX_NOTES_LENGTH,
  exportBackupJson,
  parseBackupJson,
} from '../../lib/storage';
import type { PersistedGuideState } from '../../types/guide';

const UTF8_ENCODER = new TextEncoder();

interface BackupModalProps {
  open: boolean;
  sessionUid: string | null;
  state: PersistedGuideState;
  onClose: () => void;
  onReplaceState: (next: PersistedGuideState) => void;
  onUpdateNotes: (notes: string) => void;
  onResetProgress: () => void;
}

export function BackupModal({
  open,
  sessionUid,
  state,
  onClose,
  onReplaceState,
  onUpdateNotes,
  onResetProgress,
}: BackupModalProps) {
  const [importText, setImportText] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const activeReaderRef = useRef<FileReader | null>(null);
  const readTokenRef = useRef(0);
  const sessionUidRef = useRef<string | null>(sessionUid);
  sessionUidRef.current = sessionUid;
  const openRef = useRef(open);
  openRef.current = open;
  const importTextRef = useRef(importText);
  importTextRef.current = importText;
  const confirmResetRef = useRef(confirmReset);
  confirmResetRef.current = confirmReset;
  const prevSessionUidRef = useRef<string | null>(sessionUid);

  function cancelActiveRead() {
    readTokenRef.current += 1;
    const reader = activeReaderRef.current;
    activeReaderRef.current = null;
    if (reader && reader.readyState === FileReader.LOADING) {
      try {
        reader.abort();
      } catch {
        // Ignore abort errors on readers that already settled.
      }
    }
  }

  useModalDialog({
    open,
    containerRef: dialogRef,
    onClose,
  });

  useEffect(() => {
    if (!open) {
      cancelActiveRead();
      return;
    }
    setFeedback(null);
    setConfirmReset(false);
  }, [open]);

  useEffect(() => {
    if (prevSessionUidRef.current !== sessionUid) {
      prevSessionUidRef.current = sessionUid;
      const hadActiveRead = activeReaderRef.current !== null;
      const hadPendingAction =
        confirmResetRef.current || /\S/.test(importTextRef.current);
      cancelActiveRead();
      setImportText('');
      setConfirmReset(false);
      if ((hadActiveRead || hadPendingAction) && openRef.current) {
        setFeedback({
          kind: 'err',
          text: 'Pending backup action cancelled because the active account session changed. Please retry.',
        });
      }
    }
  }, [sessionUid]);

  useEffect(() => {
    return () => {
      cancelActiveRead();
    };
  }, []);

  if (!open) return null;

  const checkedCount = Object.values(state.checked).filter(Boolean).length;
  const hasImportText = /\S/.test(importText);

  function handleDownload() {
    try {
      const json = exportBackupJson(state);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ff6-magitek-opera-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setFeedback({ kind: 'ok', text: 'Backup file downloaded.' });
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Unable to export backup JSON.',
      });
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(exportBackupJson(state));
      setFeedback({ kind: 'ok', text: 'Backup JSON copied to clipboard.' });
    } catch {
      setFeedback({
        kind: 'err',
        text: 'Clipboard unavailable in this browser context. Use Download Backup instead.',
      });
    }
  }

  function applyBackup(raw: string) {
    const parsed = parseBackupJson(raw);
    if (!parsed.ok) {
      setFeedback({ kind: 'err', text: parsed.error });
      return;
    }
    onReplaceState(parsed.state);
    setImportText('');
    setFeedback({
      kind: 'ok',
      text: `Restored backup with ${Object.values(parsed.state.checked).filter(Boolean).length} checked entries.`,
    });
  }

  function handleImportTextChange(e: ChangeEvent<HTMLTextAreaElement>) {
    const nextValue = e.target.value;
    if (
      nextValue.length > MAX_BACKUP_BYTES ||
      (nextValue.length * 3 > MAX_BACKUP_BYTES &&
        UTF8_ENCODER.encode(nextValue).byteLength > MAX_BACKUP_BYTES)
    ) {
      setFeedback({ kind: 'err', text: 'This backup file exceeds the 1 MB maximum size.' });
      return;
    }
    setImportText(nextValue);
  }

  function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    cancelActiveRead();
    if (file.size > MAX_BACKUP_BYTES) {
      setFeedback({ kind: 'err', text: 'This backup file exceeds the 1 MB maximum size.' });
      e.target.value = '';
      return;
    }
    const token = readTokenRef.current;
    const startedUid = sessionUidRef.current;
    const reader = new FileReader();
    activeReaderRef.current = reader;

    reader.onload = () => {
      if (activeReaderRef.current === reader) {
        activeReaderRef.current = null;
      }
      if (!openRef.current || readTokenRef.current !== token) {
        return;
      }
      if (sessionUidRef.current !== startedUid) {
        setFeedback({
          kind: 'err',
          text: 'Backup restore cancelled because the active account session changed. Please retry.',
        });
        return;
      }
      if (typeof reader.result === 'string') {
        applyBackup(reader.result);
      }
    };
    reader.onerror = () => {
      if (activeReaderRef.current === reader) {
        activeReaderRef.current = null;
      }
      if (!openRef.current || readTokenRef.current !== token) {
        return;
      }
      setFeedback({ kind: 'err', text: 'Could not read the selected backup file.' });
    };
    reader.onabort = () => {
      if (activeReaderRef.current === reader) {
        activeReaderRef.current = null;
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div
      className="ff6-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Backup, Restore, and Magitek Opera Ledger Notes"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="ff6-window flex max-h-[86vh] w-full max-w-xl flex-col overflow-hidden"
      >
        <div className="ff6-window-header flex items-center justify-between px-4 py-3">
          <h2 className="font-display text-base font-bold text-white">
            Save Backup &amp; Opera Ledger Notes
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="ff6-rail-btn px-2 py-1"
            aria-label="Close backup modal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto p-5 text-sm">
          {/* Export */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-ink">Export Progress</h3>
              <span className="font-mono text-xs text-ink-muted">{checkedCount} items checked</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleDownload} className="ff6-btn ff6-btn-primary">
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download JSON Backup</span>
              </button>
              <button type="button" onClick={handleCopy} className="ff6-btn">
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy JSON</span>
              </button>
            </div>
          </section>

          {/* Import */}
          <section className="space-y-2 border-t ff6-divider pt-4">
            <h3 className="font-display text-sm font-bold text-ink">Restore Backup</h3>
            <div className="flex flex-wrap items-center gap-2">
              <label className="ff6-btn cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-rose-950 dark:focus-within:outline-amber-300">
                <FileUp className="h-4 w-4" aria-hidden="true" />
                <span>Choose JSON File</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>
            <textarea
              rows={3}
              value={importText}
              onChange={handleImportTextChange}
              placeholder="Or paste exported backup JSON here..."
              className="ff6-input font-mono text-xs"
              aria-label="Paste backup JSON"
            />
            <button
              type="button"
              disabled={!hasImportText}
              onClick={() => applyBackup(importText)}
              className="ff6-btn ff6-btn-velvet"
            >
              Restore Pasted JSON
            </button>
          </section>

          {/* Run & Esper Notes */}
          <section className="space-y-2 border-t ff6-divider pt-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="ff6-notes"
                className="flex items-center gap-1.5 font-display text-sm font-bold text-ink"
              >
                <StickyNote className="h-4 w-4 text-brass" aria-hidden="true" />
                <span>Esper Stat Plan, Veldt &amp; Coliseum Notes</span>
              </label>
              <span className="font-mono text-xs text-ink-muted">
                {state.notes.length} / {MAX_NOTES_LENGTH}
              </span>
            </div>
            <textarea
              id="ff6-notes"
              rows={4}
              maxLength={MAX_NOTES_LENGTH}
              value={state.notes}
              onChange={(e) => onUpdateNotes(e.target.value)}
              placeholder="Track your Esper level-up bonuses, upgrading chest reminders (Narshe Mines Ribbon!), Veldt Rage formations, or 3-party split plans..."
              className="ff6-input text-xs"
            />
          </section>

          {/* Reset */}
          <section className="space-y-2 border-t ff6-divider pt-4">
            <h3 className="font-display text-sm font-bold text-rose-800 dark:text-rose-300">
              Reset Checklist
            </h3>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="ff6-btn text-rose-800 dark:text-rose-300"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear All Checked Progress...</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 rounded-md border border-rose-600/50 bg-rose-600/10 p-3">
                <p className="w-full text-xs font-medium text-ink">
                  This clears every checked walkthrough stop, chest &amp; hidden-item sweep, hero,
                  Esper, spell, Legendary Dragon, Bestiary entry, and trophy. Preferences and notes
                  stay intact.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    setFeedback({ kind: 'ok', text: 'Checklist progress cleared.' });
                  }}
                  className="ff6-btn ff6-btn-danger text-xs"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="ff6-btn text-xs"
                >
                  Cancel
                </button>
              </div>
            )}
          </section>

          {feedback && (
            <p
              role={feedback.kind === 'err' ? 'alert' : 'status'}
              className={`rounded-md border px-3 py-2 text-xs font-semibold ${
                feedback.kind === 'ok'
                  ? 'border-emerald-700/50 bg-emerald-500/15 text-emerald-950 dark:border-emerald-400/50 dark:text-emerald-100'
                  : 'border-rose-700/50 bg-rose-500/15 text-rose-950 dark:border-rose-400/50 dark:text-rose-100'
              }`}
            >
              {feedback.text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
