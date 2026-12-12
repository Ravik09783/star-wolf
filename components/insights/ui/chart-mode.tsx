'use client';

/**
 * Light / dark chart mode for the Insights charts. Kept apart from `chart-theme.ts` (pure
 * palettes and formatters, safe in Server Components): a React context is client-only, and the
 * shared `ui/index.ts` is imported by server pages.
 *
 * A dark shell wraps its charts in `<ChartModeContext.Provider value="dark">`; the default is light.
 */
import { createContext, useContext } from 'react';
import { PALETTES, type ChartMode, type ChartPalette } from './chart-theme';

export const ChartModeContext = createContext<ChartMode>('light');

/** The palette for the chart mode in force (light unless a provider says otherwise). */
export function useChartPalette(): ChartPalette {
  return PALETTES[useContext(ChartModeContext)];
}
