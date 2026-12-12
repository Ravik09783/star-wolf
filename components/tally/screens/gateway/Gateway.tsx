'use client';

/**
 * Gateway of Tally: left information panel (current period, current date, the
 * companies with their date of last entry) and the main menu box (§3.1).
 * Beginners: the foot of the left panel explains the highlighted menu item (./hints), and a
 * first-time visitor with no company is greeted once (learn/Welcome).
 */
import './gateway.css';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { lastVoucherDate, prewarmBooks } from '@/lib/tally/engine/books';
import { formatDateWithDay, formatPeriod } from '@/lib/tally/format';
import { useButtons, useDialogs, useNav, useTally } from '../../core/app';
import { tallyEvent } from '../../core/events';
import { useKeys } from '../../core/keys';
import { MenuPanel, type MenuItem } from '../../ui/MenuPanel';
import { loadSampleCompany } from '../company/loadSample';
import { groupGatewayItems } from '../company-tools/GroupCompany';
import { CurrentUserLine } from '../security/ui';
import { voucherEntryParams } from '../vouchers/lastType';
import { openWelcome } from '../learn/Welcome';
import { setLearn, shouldWelcome } from '../learn/state';
import { gatewayHint } from './hints';

export function Gateway() {
  const app = useTally();
  const nav = useNav();
  const router = useRouter();
  const [highlighted, setHighlighted] = useState(0);
  const dialogOpen = useDialogs().dialogs.length > 0;

  // First visit, no company yet: a short welcome with the first steps (once per browser).
  // Never on top of another box (TallyVault, a sync question …): it waits until that closes.
  useEffect(() => {
    if (dialogOpen || !shouldWelcome(app.store.companies().length > 0)) return;
    setLearn({ welcomed: true });
    void openWelcome(app, nav);
  }, [app, nav, dialogOpen]);

  // The Gateway itself needs no Books (cold start stays quick with big books); build
  // them while the user reads it, so the first report opens at once.
  useEffect(() => prewarmBooks(app.store, app.companyId), [app.store, app.companyId, app.store.version]);

  // TallyPrime's Gateway right bar holds only F2: Date and F3: Company.
  useButtons([
    { key: 'F2', label: 'Date' },
    { key: 'F3', label: 'Company' },
  ]);

  // Esc, Ctrl+Q and every "Quit" item: ask, then save what is still unsaved to the cloud before leaving.
  const quit = useCallback(
    () =>
      void app.confirm('Quit?').then((yes) => {
        if (!yes) return;
        tallyEvent(app, 'signout', { unsynced: app.store.dirtyCount(), from: 'gateway' });
        if (app.store.dirtyCount() > 0 && app.mode === 'cloud') {
          void app.save().then(() => router.push('/admin'));
        } else router.push('/admin');
      }),
    [app, router],
  );

  useKeys((k) => {
    if (k.combo === 'Esc' || k.combo === 'Ctrl+Q') {
      quit();
      return true;
    }
    return false;
  });

  const items = useMemo<MenuItem[]>(() => {
    if (!app.companyId) {
      return [
        { type: 'header', label: 'COMPANY' },
        { label: 'Create Company', hotkey: 'c', action: () => nav.push('company.create') },
        { label: 'Select Company', hotkey: 's', action: () => nav.push('company.select') },
        { label: 'Restore Backup', hotkey: 'r', action: () => nav.push('data.restore') },
        { label: 'Load Sample Company', hotkey: 'l', action: () => void loadSampleCompany(app, nav) },
        {
          label: 'Load 2-Year Sample',
          hotkey: '2',
          action: () => void loadSampleCompany(app, nav, 'two-years'),
        },
        { type: 'gap' },
        { label: 'Quit', hotkey: 'q', action: quit },
      ];
    }
    // A Group Company has no vouchers: its Gateway offers the consolidated reports (company-tools).
    if (app.company?.data.groupOf) return groupGatewayItems(app, nav, quit);
    return [
      { type: 'header', label: 'MASTERS' },
      { label: 'Create', hotkey: 'c', action: () => nav.push('masters.create') },
      { label: 'Alter', hotkey: 'a', action: () => nav.push('masters.alter') },
      { label: 'Chart of Accounts', hotkey: 'h', action: () => nav.push('masters.chart') },
      { type: 'header', label: 'TRANSACTIONS' },
      // SPEC §6.6: the last used voucher type (default Sales).
      {
        label: 'Vouchers',
        hotkey: 'v',
        action: () => nav.push('voucher.entry', { ...voucherEntryParams(app.store, app.companyId) }),
      },
      { label: 'Day Book', hotkey: 'k', action: () => nav.push('report.daybook') },
      { type: 'header', label: 'UTILITIES' },
      { label: 'Banking', hotkey: 'n', action: () => nav.push('utility.banking') },
      { type: 'header', label: 'REPORTS' },
      { label: 'Balance Sheet', hotkey: 'b', action: () => nav.push('report.balance-sheet') },
      { label: 'Profit & Loss A/c', hotkey: 'p', action: () => nav.push('report.profit-loss') },
      { label: 'Stock Summary', hotkey: 's', action: () => nav.push('report.stock-summary') },
      { label: 'Ratio Analysis', hotkey: 'r', action: () => nav.push('report.ratio') },
      { type: 'gap' },
      { label: 'Display More Reports', hotkey: 'd', action: () => nav.push('report.more') },
      { label: 'Dashboard', hotkey: 'o', action: () => nav.push('report.dashboard') },
      { type: 'gap' },
      {
        label: 'Quit',
        hotkey: 'q',
        action: quit,
      },
    ];
  }, [app, nav, quit]);

  // As in TallyPrime: the loaded companies, the current one first (F3 changes, Alt+F3 loads, Ctrl+F3 shuts).
  const loaded = new Set(app.loadedCompanies);
  const all = app.store.companies();
  const companies = all
    .filter((c) => loaded.has(c.id))
    .sort((a, b) => Number(b.id === app.companyId) - Number(a.id === app.companyId));
  const online = app.mode === 'cloud';
  const item = items[highlighted];
  const itemLabel = item && 'action' in item ? item.label : undefined;
  const hint = gatewayHint(itemLabel);

  return (
    <div className="t-gateway" data-testid="t-gateway">
      <section className="t-gw-info" aria-label="Company information">
        <div className="t-gw-row">
          <div className="t-gw-block">
            <div className="t-gw-label">Current Period</div>
            <div className="t-gw-value" data-testid="t-current-period">
              {app.companyId ? formatPeriod(app.period.from, app.period.to) : ''}
            </div>
          </div>
          <div className="t-gw-block t-gw-right">
            <div className="t-gw-label">Current Date</div>
            <div className="t-gw-value" data-testid="t-current-date">
              {formatDateWithDay(app.date)}
            </div>
          </div>
        </div>
        <div className="t-gw-companies">
          <div className="t-gw-head">
            <span>Name of Company</span>
            <span>Date of Last Entry</span>
          </div>
          <div className="t-gw-list">
            {companies.length === 0 ? (
              <div className="t-gw-empty">
                {all.length === 0
                  ? 'No company has been created yet.'
                  : 'No company is loaded. Press F3 to select one.'}
              </div>
            ) : null}
            {companies.map((c) => {
              const isOpen = c.id === app.companyId;
              const last = lastVoucherDate(app.store, c.id);
              return (
                <div
                  key={c.id}
                  className={`t-gw-company ${isOpen ? 'is-open' : 'is-other'}`}
                  // Another loaded company becomes current with a click (F3 Change Company from the keyboard).
                  onClick={isOpen ? undefined : () => app.selectCompany(c.id)}
                  title={isOpen ? undefined : `Make "${c.data.name}" the current company`}
                  data-testid="t-gw-company"
                >
                  <span>{c.data.name}</span>
                  <span className="t-gw-online">{online ? '(c)' : ''}</span>
                  <span>{last ? formatDateWithDay(last).split(', ')[1] : 'No Vouchers Entered'}</span>
                </div>
              );
            })}
            {/* security: the user logged in to a company with Security Control */}
            <CurrentUserLine />
          </div>
        </div>
        {online && companies.length ? (
          <div className="t-gw-foot">* (c) Connected for online access</div>
        ) : null}
        {/* What the highlighted menu item does, in one plain line (fixed height: no layout shift). */}
        <div className="t-gw-hint" data-testid="t-gw-hint" aria-live="polite">
          {hint ? (
            <>
              <b>{itemLabel}</b> — {hint}
            </>
          ) : null}
        </div>
      </section>
      <section className="t-gw-menu">
        <MenuPanel
          title="Gateway of Tally"
          items={items}
          testId="t-gateway-menu"
          onIndexChange={setHighlighted}
        />
      </section>
    </div>
  );
}
