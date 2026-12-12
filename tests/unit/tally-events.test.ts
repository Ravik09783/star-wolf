/**
 * components/tally/core/events.ts: the activity-event helper the Tally screens call.
 * Cloud mode reaches the RPC with a trimmed detail, local mode is silent, a failing RPC
 * never surfaces, and dev builds keep the last 50 events for window.__tally.events.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_DETAIL_STRING } from '@/lib/insights/events';

// The hook's only dependency on the React app; the helper itself is plain TypeScript.
vi.mock('@/components/tally/core/app', () => ({ useTally: () => ({ mode: 'cloud', companyId: 'c1' }) }));

import {
  configureTallyEvents,
  RECENT_EVENTS_MAX,
  recentTallyEvents,
  screenSizeClass,
  tallyEvent,
  voucherDetail,
} from '@/components/tally/core/events';

const flush = () => new Promise((r) => setTimeout(r, 0));

describe('tallyEvent', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    recentTallyEvents.length = 0;
    warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });
  afterEach(() => {
    warn.mockRestore();
    configureTallyEvents({});
  });

  it('cloud mode: calls the RPC with the company and detail, and remembers the event', async () => {
    const rpc = vi.fn(async () => ({ error: null }));
    configureTallyEvents({ configured: true, rpc });
    tallyEvent({ mode: 'cloud', companyId: 'c1' }, 'print', {
      voucher: 'Sales',
      number: '7',
      format: 'browser',
    });
    await flush();
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith({
      p_company: 'c1',
      p_event: 'print',
      p_detail: { voucher: 'Sales', number: '7', format: 'browser' },
    });
    expect(recentTallyEvents).toHaveLength(1);
    expect(recentTallyEvents[0]).toMatchObject({ event: 'print', companyId: 'c1', detail: { number: '7' } });
    expect(typeof recentTallyEvents[0]!.at).toBe('string');
  });

  it('an event about no company sends null; a missing detail sends {}', async () => {
    const rpc = vi.fn(async () => ({ error: null }));
    configureTallyEvents({ configured: true, rpc });
    tallyEvent({ mode: 'cloud', companyId: null }, 'open');
    await flush();
    expect(rpc).toHaveBeenCalledWith({ p_company: null, p_event: 'open', p_detail: {} });
  });

  it('local mode is silent: no RPC, nothing remembered', async () => {
    const rpc = vi.fn(async () => ({ error: null }));
    configureTallyEvents({ configured: true, rpc });
    tallyEvent({ mode: 'local', companyId: 'c1' }, 'backup', { records: 3 });
    await flush();
    expect(rpc).not.toHaveBeenCalled();
    expect(recentTallyEvents).toHaveLength(0);
  });

  it('swallows a rejected RPC, a thrown RPC and an error answer', async () => {
    const rejecting = vi.fn(async () => {
      throw new Error('network down');
    });
    configureTallyEvents({ configured: true, rpc: rejecting });
    expect(() => tallyEvent({ mode: 'cloud', companyId: 'c1' }, 'export', { format: 'xlsx' })).not.toThrow();
    await flush();

    const throwing = vi.fn(() => {
      throw new Error('sync throw');
    }) as unknown as NonNullable<Parameters<typeof configureTallyEvents>[0]['rpc']>;
    configureTallyEvents({ configured: true, rpc: throwing });
    expect(() => tallyEvent({ mode: 'cloud', companyId: 'c1' }, 'export')).not.toThrow();
    await flush();

    const failing = vi.fn(async () => ({ error: { message: 'permission denied' } }));
    configureTallyEvents({ configured: true, rpc: failing });
    expect(() => tallyEvent({ mode: 'cloud', companyId: 'c1' }, 'export')).not.toThrow();
    await flush();
    expect(failing).toHaveBeenCalledTimes(1);
    // The event is still remembered locally even when the cloud refused it.
    expect(recentTallyEvents.filter((e) => e.event === 'export')).toHaveLength(3);
  });

  it('trims the detail before it leaves (long strings cut to MAX_DETAIL_STRING, undefined dropped)', async () => {
    const rpc = vi.fn(async () => ({ error: null }));
    configureTallyEvents({ configured: true, rpc });
    tallyEvent({ mode: 'cloud', companyId: 'c1' }, 'import.excel', {
      file: 'x'.repeat(2000),
      skipped: undefined,
      imported: 12,
    });
    await flush();
    const sent = (rpc.mock.calls[0] as unknown as [{ p_detail: Record<string, unknown> }])[0].p_detail;
    expect((sent.file as string).length).toBe(MAX_DETAIL_STRING);
    expect('skipped' in sent).toBe(false);
    expect(sent.imported).toBe(12);
  });

  it('keeps only the last RECENT_EVENTS_MAX events, newest last', async () => {
    configureTallyEvents({ configured: true, rpc: vi.fn(async () => ({ error: null })) });
    for (let i = 0; i < RECENT_EVENTS_MAX + 7; i++)
      tallyEvent({ mode: 'cloud', companyId: 'c1' }, 'heartbeat', { n: i });
    expect(recentTallyEvents).toHaveLength(RECENT_EVENTS_MAX);
    expect(recentTallyEvents[0]!.detail.n).toBe(7);
    expect(recentTallyEvents[RECENT_EVENTS_MAX - 1]!.detail.n).toBe(RECENT_EVENTS_MAX + 6);
  });
});

describe('detail helpers', () => {
  it('screenSizeClass follows the Tally phone breakpoint', () => {
    expect(screenSizeClass(390)).toBe('phone');
    expect(screenSizeClass(760)).toBe('phone');
    expect(screenSizeClass(800)).toBe('tablet');
    expect(screenSizeClass(1366)).toBe('desktop');
  });

  it('voucherDetail names the voucher kind, number and date only', () => {
    const books = { voucherTypeName: () => 'Sales' } as unknown as Parameters<typeof voucherDetail>[0];
    const voucher = {
      data: { voucherTypeId: 'vt1', number: 'INV/7', date: '2026-04-05', partyLedgerId: 'p1', entries: [] },
    } as unknown as Parameters<typeof voucherDetail>[1];
    expect(voucherDetail(books, voucher)).toEqual({ voucher: 'Sales', number: 'INV/7', date: '2026-04-05' });
  });
});
