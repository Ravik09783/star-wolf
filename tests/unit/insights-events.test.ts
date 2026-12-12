import { describe, expect, it, vi } from 'vitest';
import { logTallyEvent, MAX_DETAIL_KEYS, MAX_DETAIL_STRING, trimEventDetail } from '@/lib/insights/events';

describe('trimEventDetail', () => {
  it('keeps small values as they are', () => {
    expect(trimEventDetail({ voucher: '45', count: 3, ok: true, none: null, list: [1, 2] })).toEqual({
      voucher: '45',
      count: 3,
      ok: true,
      none: null,
      list: [1, 2],
    });
  });

  it('cuts long strings, drops undefined / functions and caps the number of keys', () => {
    const detail: Record<string, unknown> = { long: 'x'.repeat(2000), gone: undefined, fn: () => 1 };
    for (let i = 0; i < 50; i++) detail[`k${i}`] = i;
    const out = trimEventDetail(detail);
    expect((out.long as string).length).toBe(MAX_DETAIL_STRING);
    expect('gone' in out).toBe(false);
    expect('fn' in out).toBe(false);
    expect(Object.keys(out)).toHaveLength(MAX_DETAIL_KEYS);
  });

  it('turns large nested values into a cut JSON string, and bad numbers into null', () => {
    const out = trimEventDetail({ big: { rows: 'y'.repeat(1000) }, nan: Number.NaN });
    expect(typeof out.big).toBe('string');
    expect((out.big as string).length).toBe(MAX_DETAIL_STRING);
    expect(out.nan).toBeNull();
    expect(trimEventDetail(null)).toEqual({});
  });
});

describe('logTallyEvent', () => {
  it('does nothing in local mode', async () => {
    const rpc = vi.fn(async () => ({ error: null }));
    await logTallyEvent({ mode: 'local', companyId: null, event: 'open' }, { configured: true, rpc });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('does nothing when Supabase is not configured', async () => {
    const rpc = vi.fn(async () => ({ error: null }));
    await logTallyEvent({ mode: 'cloud', companyId: null, event: 'open' }, { configured: false, rpc });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('ignores an invalid event name', async () => {
    const rpc = vi.fn(async () => ({ error: null }));
    await logTallyEvent({ mode: 'cloud', companyId: null, event: 'Bad Name' }, { configured: true, rpc });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('calls the RPC with the trimmed detail in cloud mode', async () => {
    const rpc = vi.fn(async () => ({ error: null }));
    await logTallyEvent(
      { mode: 'cloud', companyId: 'c1', event: 'print', detail: { voucher: '45', note: 'z'.repeat(900) } },
      { configured: true, rpc },
    );
    expect(rpc).toHaveBeenCalledWith({
      p_company: 'c1',
      p_event: 'print',
      p_detail: { voucher: '45', note: 'z'.repeat(MAX_DETAIL_STRING) },
    });
  });

  it('never throws (errors and rejections are swallowed with one warning)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await expect(
      logTallyEvent(
        { mode: 'cloud', companyId: null, event: 'open' },
        { configured: true, rpc: async () => ({ error: { message: 'denied' } }) },
      ),
    ).resolves.toBeUndefined();
    await expect(
      logTallyEvent(
        { mode: 'cloud', companyId: null, event: 'open' },
        {
          configured: true,
          rpc: async () => {
            throw new Error('offline');
          },
        },
      ),
    ).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});
