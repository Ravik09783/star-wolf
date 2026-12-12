'use server';

import { z } from 'zod';
import { parseInput, staffAction } from '@/lib/actions';
import { audit } from '@/lib/audit';
import { createClient } from '@/lib/supabase/server';
import type { Json } from '@/types/database';
import { ok, fail, type ActionResult } from '@/lib/utils';

/*
 * Owner insights (/admin/insights) — the only writes the insights pages make:
 *   · the owner's review of a red flag ("Checked – OK" / "Needs action" + note)
 *   · red-flag thresholds and switched-off rules (insights_settings key 'flags')
 * Permission 'insights' (admins implicitly). Writes go through the signed-in user's
 * client, so the RLS policies of migration 0013 apply as well; reviewed_by / updated_by
 * are stamped by the database. The pages are rendered per request (no cache to bust).
 */

const RULE_ID = /^[a-z0-9][a-z0-9._-]{0,99}$/;

const reviewSchema = z.object({
  companyId: z.string().uuid(),
  flagKey: z.string().trim().min(1).max(300),
  ruleId: z.string().trim().regex(RULE_ID, 'Unknown rule'),
  status: z.enum(['ok', 'action']),
  note: z
    .string()
    .trim()
    .max(2000, 'Keep the note under 2,000 characters')
    .optional()
    .transform((v) => v ?? ''),
  fingerprint: z
    .string()
    .max(2000)
    .optional()
    .transform((v) => v ?? ''),
});

const clearSchema = z.object({
  companyId: z.string().uuid(),
  flagKey: z.string().trim().min(1).max(300),
});

const settingsSchema = z.object({
  thresholds: z
    .record(
      z.string().regex(/^[a-z0-9][a-z0-9._-]{0,99}\.[a-zA-Z0-9_-]{1,40}$/, 'Unknown threshold'),
      z.number().finite().min(0).max(1e12),
    )
    .default({}),
  disabled: z
    .array(z.string().regex(RULE_ID))
    .max(200)
    .default([])
    .transform((list) => [...new Set(list)]),
});

export type FlagReviewInput = z.input<typeof reviewSchema>;
export type FlagReviewResult = { status: 'ok' | 'action'; note: string; reviewedAt: string };
export type InsightsFlagSettingsInput = z.input<typeof settingsSchema>;

/** Mark a red flag "Checked – OK" or "Needs action", with a note. */
export async function saveFlagReviewAction(
  input: FlagReviewInput | FormData,
): Promise<ActionResult<FlagReviewResult>> {
  return staffAction('insights', async (user) => {
    const parsed = parseInput(reviewSchema, input);
    if (!parsed.ok) return parsed.error;
    const { companyId, flagKey, ruleId, status, note, fingerprint } = parsed.data;
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('insights_flag_reviews')
      .upsert(
        { company_id: companyId, flag_key: flagKey, rule_id: ruleId, status, note, fingerprint },
        { onConflict: 'company_id,flag_key' },
      )
      .select('status, note, reviewed_at')
      .single();
    if (error || !data) {
      console.error('[insights] flag review failed', error?.message);
      return fail('Could not save the review. Please try again.');
    }
    await audit(user, 'insights.flag_review', {
      entityType: 'insights_flag',
      entityId: flagKey,
      summary: `${status === 'ok' ? 'Checked – OK' : 'Needs action'}: ${ruleId}`,
      diff: { companyId, ruleId, status, note } as Json,
    });
    return ok(
      { status: data.status as 'ok' | 'action', note: data.note, reviewedAt: data.reviewed_at },
      status === 'ok' ? 'Marked as checked' : 'Marked as needs action',
    );
  });
}

/** Remove the review of a flag (it shows as new again). */
export async function clearFlagReviewAction(
  input: z.input<typeof clearSchema> | FormData,
): Promise<ActionResult<undefined>> {
  return staffAction('insights', async (user) => {
    const parsed = parseInput(clearSchema, input);
    if (!parsed.ok) return parsed.error;
    const { companyId, flagKey } = parsed.data;
    const supabase = await createClient();
    const { error } = await supabase
      .from('insights_flag_reviews')
      .delete()
      .eq('company_id', companyId)
      .eq('flag_key', flagKey);
    if (error) {
      console.error('[insights] clear flag review failed', error.message);
      return fail('Could not clear the review. Please try again.');
    }
    await audit(user, 'insights.flag_review_clear', {
      entityType: 'insights_flag',
      entityId: flagKey,
      summary: 'Review cleared',
      diff: { companyId } as Json,
    });
    return ok(undefined, 'Review cleared');
  });
}

/** Save red-flag thresholds ("<ruleId>.<key>": number) and switched-off rules. */
export async function saveInsightsSettingsAction(
  input: InsightsFlagSettingsInput,
): Promise<ActionResult<undefined>> {
  return staffAction('insights', async (user) => {
    const parsed = parseInput(settingsSchema, input);
    if (!parsed.ok) return parsed.error;
    const value = { thresholds: parsed.data.thresholds, disabled: parsed.data.disabled };
    const supabase = await createClient();
    const { error } = await supabase
      .from('insights_settings')
      .upsert({ key: 'flags', value: value as Json }, { onConflict: 'key' });
    if (error) {
      console.error('[insights] settings save failed', error.message);
      return fail('Could not save the settings. Please try again.');
    }
    await audit(user, 'insights.settings', {
      entityType: 'insights_settings',
      entityId: 'flags',
      summary: 'Red-flag thresholds saved',
      diff: value as Json,
    });
    return ok(undefined, 'Settings saved');
  });
}

/* ------------------------------------------------- dashboard targets / layout --- */

const targetsSchema = z.object({
  sales: z.coerce.number().finite().min(0).max(1e12).default(0),
  collections: z.coerce.number().finite().min(0).max(1e12).default(0),
});

const WIDGET_ID = /^[a-z][a-zA-Z0-9:_-]{0,60}$/;

const layoutSchema = z.object({
  order: z.array(z.string().regex(WIDGET_ID)).max(100),
  hidden: z.array(z.string().regex(WIDGET_ID)).max(100),
  preset: z.string().regex(WIDGET_ID).nullable().optional(),
});

export type InsightsTargetsInput = z.input<typeof targetsSchema>;
export type DashboardLayoutInput = z.input<typeof layoutSchema>;

/** Monthly sales and collection targets of the dashboard (insights_settings key 'targets'; 0 = no target). */
export async function saveInsightsTargetsAction(
  input: InsightsTargetsInput,
): Promise<ActionResult<undefined>> {
  return staffAction('insights', async (user) => {
    const parsed = parseInput(targetsSchema, input);
    if (!parsed.ok) return parsed.error;
    const value = { sales: parsed.data.sales, collections: parsed.data.collections };
    const supabase = await createClient();
    const { error } = await supabase
      .from('insights_settings')
      .upsert({ key: 'targets', value: value as Json }, { onConflict: 'key' });
    if (error) {
      console.error('[insights] targets save failed', error.message);
      return fail('Could not save the targets. Please try again.');
    }
    await audit(user, 'insights.targets', {
      entityType: 'insights_settings',
      entityId: 'targets',
      summary: 'Monthly targets saved',
      diff: value as Json,
    });
    return ok(undefined, 'Targets saved');
  });
}

/** The signed-in owner's dashboard layout (insights_settings key `layout.<user id>`). Not audited: a view preference. */
export async function saveDashboardLayoutAction(
  input: DashboardLayoutInput,
): Promise<ActionResult<undefined>> {
  return staffAction('insights', async (user) => {
    const parsed = parseInput(layoutSchema, input);
    if (!parsed.ok) return parsed.error;
    const value = {
      order: parsed.data.order,
      hidden: parsed.data.hidden,
      preset: parsed.data.preset ?? null,
    };
    const supabase = await createClient();
    const { error } = await supabase
      .from('insights_settings')
      .upsert({ key: `layout.${user.id}`, value: value as Json }, { onConflict: 'key' });
    if (error) {
      console.error('[insights] layout save failed', error.message);
      return fail('Could not save the layout. It is kept in this browser.');
    }
    return ok(undefined);
  });
}
