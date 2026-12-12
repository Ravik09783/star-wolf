'use client';

import type { ReportTable } from '@/lib/tally/export/table';

/**
 * Lists on the page register here (DataList with `exportName`), so the header's Export menu can write
 * every list on the page to one Excel file — all rows (every page), in the order the owner sorted them.
 */
const tables = new Map<string, () => ReportTable>();

export function registerExport(id: string, get: () => ReportTable): () => void {
  tables.set(id, get);
  return () => {
    if (tables.get(id) === get) tables.delete(id);
  };
}

export function exportTables(): ReportTable[] {
  return [...tables.values()].map((get) => get());
}

export function hasExports(): boolean {
  return tables.size > 0;
}
