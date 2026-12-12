/**
 * Insights charts. Every chart takes plain JSON (built on the server), carries a one-line `summary`,
 * links each datum through `href`, and offers its numbers as a table. Recharts charts load lazily.
 */
export { TrendChart, BarsChart } from './TrendChart';
export { RankedBars } from './RankedBars';
export { AgeingBars, AGEING_LABELS } from './AgeingBars';
export { Heatmap, HEAT_ROWS_MON, HEAT_ROWS_SUN } from './Heatmap';
export { Sparkline } from './Sparkline';
export { LazyChart, ChartFrame } from './ChartFrame';
export type * from './types';
