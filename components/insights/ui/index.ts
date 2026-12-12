/**
 * Insights design system — one import for every page view:
 *   import { Shell, Card, StatTile, DataList, TrendChart } from '@/components/insights/ui';
 * Each component's props are documented in one JSDoc line above it in its own file.
 *
 * Layout   Shell (frame + toolbar + rail) · Card · WidgetBoard (customisable dashboard) · RecordDetail
 * Numbers  Money (₹ short, exact on hover/tap) · When (date + weekday + relative) · InfoTip (ⓘ)
 * Tiles    StatTile (question → answer → link) · KpiTile (value + sparkline + vs) · ProgressBar · Sentence
 * Lists    DataList (sortable, filter chips, search, 50/page, cards on phones, Excel export) · Timeline · DiffView
 * Flags    FlagItem · FlagReviewForm · FlagList · SeverityChip
 * Nav      Breadcrumbs · Tabs · FilterChips (all links: state lives in the URL)
 * Feedback EmptyState · Skeleton · SkeletonCard · SkeletonRows · Notice
 * Charts   TrendChart · BarsChart · RankedBars · AgeingBars · Heatmap · Sparkline · LazyChart (see ../charts)
 */
export { cx } from './cx';
export { useNavigate } from './navigate';
export * from './chart-theme';
export { registerExport, exportTables, hasExports } from './export-registry';
export { INSIGHTS_ICONS, SectionIcon } from './icons';

export { Card } from './Card';
export { InfoTip } from './InfoTip';
export { Money, type MoneyTone } from './Money';
export { When } from './When';
export { SeverityChip, ActionChip, Avatar, actionOf, type ActionKind } from './chips';
export { Breadcrumbs, Tabs, FilterChips, type Crumb, type TabItem, type ChipItem } from './nav';
export { EmptyState, Skeleton, SkeletonCard, SkeletonRows, Notice } from './feedback';
export { StatTile, KpiTile, ProgressBar, Sentence, type ChangeInfo } from './tiles';
export { DataList, type DataColumn, type DataChip, type DataListState } from './DataList';
export { DiffView, type DiffData, type DiffField, type DiffLine } from './DiffView';
export { Timeline, type TimelineItem } from './Timeline';
export {
  FlagItem,
  FlagReviewForm,
  FlagList,
  type FlagItemData,
  type FlagReviewInput,
  type FlagReviewStatus,
  type ReviewHandler,
  type ClearHandler,
} from './FlagItem';
export {
  RecordDetail,
  RECORD_TABS,
  RECORD_TAB_LABELS,
  type RecordBadge,
  type RecordFact,
  type RecordTab,
} from './RecordDetail';
export {
  Popover,
  SearchBar,
  CompanyPicker,
  PeriodPicker,
  SectionsMenu,
  NavEntry,
  ExportMenu,
  PrintButton,
  AutoRefresh,
} from './toolbar';
export { Shell } from './Shell';
export { WidgetBoard, type WidgetDef, type WidgetPreset, type WidgetLayout } from './WidgetBoard';

export * from '../charts';
