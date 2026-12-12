/**
 * Open Keyboard Shortcuts (Ctrl+F1, F1 → Keyboard Shortcuts) remembering the screen that was on
 * top: its title and right button bar become "Keys on this screen".
 */
import { screenChrome, type Nav } from '../../../core/app';
import type { ButtonDef, ScreenEntry } from '../../../core/screens';
import { SCREENS } from '../../registry';
import type { HelpFrom } from './shortcuts';

/** Right bar of screens that declare none (as the Shell draws it). */
const DEFAULT_BUTTONS: ButtonDef[] = [
  { key: 'F2', label: 'Date' },
  { key: 'F3', label: 'Company' },
];

/** The "‹" alternates the Shell adds to F2 / F3 (Shell.tsx BUILTIN_ALTERNATES). */
const ALTERNATES: Record<string, ButtonDef[]> = {
  F2: [{ key: 'Alt+F2', label: 'Period' }],
  F3: [
    { key: 'Alt+F3', label: 'Select Company' },
    { key: 'Ctrl+F3', label: 'Shut Company' },
  ],
};

export function screenTitle(entry: ScreenEntry): string {
  const custom = screenChrome.titles.get(entry.instance);
  if (custom) return custom;
  const def = SCREENS[entry.screen];
  if (!def) return entry.screen;
  return typeof def.title === 'function' ? def.title(entry.params) : def.title;
}

/** What "Keys on this screen" needs to know about a screen on the stack. */
export function helpFrom(entry: ScreenEntry): HelpFrom {
  const declared = screenChrome.buttons.get(entry.instance) ?? DEFAULT_BUTTONS;
  const visible = declared.filter((b) => b.key !== '-' && b.label.trim());
  const keys = new Set(visible.map((b) => b.key));
  const extra = visible.flatMap((b) => (ALTERNATES[b.key] ?? []).filter((a) => !keys.has(a.key)));
  return {
    screen: entry.screen,
    title: screenTitle(entry),
    buttons: [...visible, ...extra].map((b) => ({ key: b.key, label: b.label })),
    params: entry.params,
  };
}

/** Open Keyboard Shortcuts for the screen on top (does nothing when that is Help itself). */
export function openShortcuts(nav: Nav): void {
  const top = nav.stack[nav.stack.length - 1];
  if (!top || top.screen === 'help.shortcuts') return;
  nav.push('help.shortcuts', { from: helpFrom(top) });
}
