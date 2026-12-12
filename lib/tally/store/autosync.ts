/**
 * Auto-save and background sync (cloud mode).
 *
 *  · Every change is uploaded a moment after it is made: `debounceMs` after the last edit,
 *    and at the latest `maxWaitMs` after the first unsaved one, so a burst of entries is one
 *    upload, not many. Ctrl+S still saves at once.
 *  · Downloads run when the app pokes (start, focus, reconnect, a timer while visible).
 *  · A failed attempt backs off (RETRY_MS); coming back online retries at once.
 *  · Offline, nothing is attempted: unsaved rows are already on disk (IndexedDB), so they
 *    survive a reload or a crash and go up on the first attempt that reaches the cloud,
 *    in this visit or a later one.
 *  · Rows the cloud refused (too large) and rows waiting in the conflicts screen are left
 *    out until they change or the user picks a side; they never block the other rows.
 */
import type { LocalRow, RemoteRow } from '../types';
import type { TallyStore } from './store';
import { RejectedRowsError, type SyncEngine } from './sync';

/** Wait before the 1st, 2nd, … retry after a failure (the last one repeats). */
export const RETRY_MS: readonly number[] = [2_000, 5_000, 15_000, 30_000, 60_000, 120_000];

export interface AutoSyncOptions {
  /** Quiet time after the last edit before uploading. */
  debounceMs?: number;
  /** Upload at the latest this long after the first unsaved edit, even while editing goes on. */
  maxWaitMs?: number;
  retryMs?: readonly number[];
  /** navigator.onLine by default. */
  isOnline?: () => boolean;
  /** An automatic save finished (conflicts: the ones it found). */
  onSaved?: (result: { saved: number; conflicts: RemoteRow[] }) => void;
  /** The cloud refused some rows (too large); they stay unsaved here and are not retried until edited. */
  onRejected?: (error: RejectedRowsError) => void;
}

export class AutoSync {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private dueAt = 0;
  /** When the oldest change not yet uploaded was made (null: none waiting). */
  private firstDirtyAt: number | null = null;
  private failures = 0;
  private retryAt: number | null = null;
  private running = false;
  /** A request arrived while an attempt was running: run once more right after. */
  private again = false;
  /** Rows the cloud refused, by id → the rev that was refused (a later edit is tried again). */
  private readonly stuck = new Map<string, number>();
  private unsubscribe: (() => void) | null = null;
  private countNext = false;
  private readonly debounceMs: number;
  private readonly maxWaitMs: number;
  private readonly retryMs: readonly number[];

  constructor(
    private readonly sync: SyncEngine,
    private readonly store: TallyStore,
    private readonly opts: AutoSyncOptions = {},
  ) {
    this.debounceMs = opts.debounceMs ?? 1_500;
    this.maxWaitMs = opts.maxWaitMs ?? 10_000;
    this.retryMs = opts.retryMs?.length ? opts.retryMs : RETRY_MS;
  }

  get started(): boolean {
    return this.unsubscribe !== null;
  }

  /** Start watching the store; `catchUp` downloads at once ("X of Y" progress after a long absence). */
  start(opts: { catchUp?: boolean } = {}): void {
    if (!this.sync.enabled || this.started) return;
    this.unsubscribe = this.store.subscribe(this.onChange);
    this.sync.note({ auto: true, retryAt: null });
    this.countNext = Boolean(opts.catchUp);
    this.kick(0);
  }

  stop(): void {
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.clearTimer();
    this.retryAt = null;
    this.sync.note({ auto: false, retryAt: null });
  }

  /** Focus, timer, tab shown: sync soon unless waiting out a back-off. */
  poke(): void {
    if (!this.started || this.retryAt !== null) return;
    this.kick(0);
  }

  /** Tab hidden or closing: upload what is waiting now, without the usual pause. */
  flush(): void {
    if (!this.started || this.retryAt !== null || this.pending().length === 0) return;
    this.kick(0);
  }

  /** Back online, or "Retry now": forget the back-off and sync at once. */
  retryNow(): void {
    if (!this.started) return;
    this.failures = 0;
    this.retryAt = null;
    this.sync.note({ retryAt: null });
    this.kick(0);
  }

  /** Rows an automatic save would upload now. */
  pending(): LocalRow[] {
    const skip = this.skipper();
    return this.store.dirtyRows().filter((r) => !skip(r));
  }

  /* ------------------------------------------------------------------ internals */

  private skipper(): (row: LocalRow) => boolean {
    const waiting = new Set(this.sync.status.conflicts.map((c) => c.id));
    return (r) => waiting.has(r.id) || this.stuck.get(r.id) === r.rev;
  }

  private onChange = (): void => {
    if (!this.started || this.store.dirtyCount() === 0) return;
    if (this.pending().length === 0) return;
    const now = Date.now();
    this.firstDirtyAt ??= now;
    // During a back-off the retry uploads these too.
    if (this.retryAt !== null) return;
    const delay = Math.max(0, Math.min(this.debounceMs, this.firstDirtyAt + this.maxWaitMs - now));
    this.setTimer(delay);
  };

  /** Run an attempt within `delay` ms (sooner wins over a later timer). */
  private kick(delay: number): void {
    const due = Date.now() + delay;
    if (this.timer && this.dueAt <= due) return;
    this.setTimer(delay);
  }

  private setTimer(delay: number): void {
    this.clearTimer();
    this.dueAt = Date.now() + delay;
    this.timer = setTimeout(() => {
      this.timer = null;
      void this.fire();
    }, delay);
  }

  private clearTimer(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  private online(): boolean {
    if (this.opts.isOnline) return this.opts.isOnline();
    // Only an explicit `false` means offline (Node has a navigator without onLine).
    return typeof navigator === 'undefined' || navigator.onLine !== false;
  }

  private async fire(): Promise<void> {
    if (!this.started) return;
    if (this.running) {
      this.again = true;
      return;
    }
    // Offline: nothing to try. The 'online' event calls retryNow().
    if (!this.online()) return;
    this.running = true;
    this.retryAt = null;
    let failed = false;
    try {
      const rows = this.pending();
      if (rows.length) {
        this.firstDirtyAt = null;
        const result = await this.sync.save({ skip: this.skipper() });
        this.opts.onSaved?.(result);
      } else {
        const count = this.countNext;
        await this.sync.pull({ count });
        this.countNext = false;
      }
      this.failures = 0;
    } catch (error) {
      if (error instanceof RejectedRowsError) {
        for (const r of error.rows) this.stuck.set(r.id, r.rev);
        this.failures = 0;
        this.opts.onRejected?.(error);
      } else {
        failed = true;
        const wait = this.retryMs[Math.min(this.failures, this.retryMs.length - 1)]!;
        this.failures++;
        this.retryAt = Date.now() + wait;
        this.setTimer(wait);
      }
    } finally {
      this.running = false;
    }
    if (!this.started) return;
    this.sync.note({ retryAt: this.retryAt });
    if (failed) return;
    if (this.again) {
      this.again = false;
      this.kick(0);
    } else if (this.pending().length) {
      // Edits made while this attempt ran: upload them after the usual pause.
      this.firstDirtyAt ??= Date.now();
      this.kick(this.debounceMs);
    }
  }
}
