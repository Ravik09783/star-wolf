import {
  ArrowUpRight,
  Boxes,
  CircleHelp,
  Flag,
  HandCoins,
  History,
  House,
  Landmark,
  Receipt,
  Search,
  Settings,
  ShoppingBag,
  TrendingUp,
  Truck,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { InsightsIcon } from '@/lib/insights/pages';

/** Icons of the insights sections (lib/insights/pages.ts → InsightsIcon). */
export const INSIGHTS_ICONS: Record<InsightsIcon, LucideIcon> = {
  home: House,
  wallet: Wallet,
  'hand-coins': HandCoins,
  receipt: Receipt,
  'arrow-out': ArrowUpRight,
  trend: TrendingUp,
  history: History,
  flag: Flag,
  landmark: Landmark,
  boxes: Boxes,
  search: Search,
  shopping: ShoppingBag,
  truck: Truck,
  help: CircleHelp,
  users: Users,
  settings: Settings,
};

/** SectionIcon — the lucide icon of an insights section. Props: name (InsightsIcon; unknown → home icon), className?. */
export function SectionIcon({ name, className }: { name: string; className?: string }) {
  const Icon = INSIGHTS_ICONS[name as InsightsIcon] ?? House;
  return <Icon className={className} aria-hidden="true" />;
}
