import 'server-only';

/**
 * The owner's saved dashboard layout (insights_settings key `layout.<user id>`): widget order, hidden
 * widgets and the chosen preset. Saved by saveDashboardLayoutAction; the browser also keeps a copy in
 * localStorage (WidgetBoard), which is all there is without a database.
 */
import { isSupabaseConfigured } from '@/lib/env';
import { createClient } from '@/lib/supabase/server';

export interface SavedLayout {
  order: string[];
  hidden: string[];
  preset?: string | null;
}

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, 100) : [];

/** Plain-object value → layout (anything malformed → null). */
export function parseLayout(value: unknown): SavedLayout | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  const order = strings(v.order);
  if (!order.length) return null;
  return { order, hidden: strings(v.hidden), preset: typeof v.preset === 'string' ? v.preset : null };
}

export async function loadDashboardLayout(userId: string): Promise<SavedLayout | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('insights_settings')
      .select('value')
      .eq('key', `layout.${userId}`)
      .maybeSingle();
    if (error || !data) return null;
    return parseLayout(data.value);
  } catch {
    return null;
  }
}
