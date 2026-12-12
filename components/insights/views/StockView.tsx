'use client';

/**
 * /admin/insights/stock — "What stock do I have, and what is running out?": stock value by group, items
 * below their reorder level or below zero, and every item with its quantity, value and last movement.
 */
import {
  Card,
  DataList,
  EmptyState,
  Money,
  RankedBars,
  Shell,
  cx,
  type DataColumn,
} from '@/components/insights/ui';
import { pct } from '@/lib/insights/format';
import type { StockRowVM, StockVM } from '@/lib/insights/views/stock';
import { A, Chips, Figures, Pill, Sentences, Truncated } from './home/common';

const BADGE_TONE = { negative: 'bad', low: 'warn', none: 'muted' } as const;
const BADGE_WORD = { negative: 'Below zero', low: 'Low', none: 'Out of stock' } as const;

export function StockView({ vm }: { vm: StockVM }) {
  const cols: DataColumn<StockRowVM>[] = [
    { key: 'name', header: 'Item', mobile: 'title', cell: (r) => r.name, sortValue: (r) => r.name },
    {
      key: 'group',
      header: 'Group',
      mobile: 'subtitle',
      cell: (r) => r.group || '—',
      sortValue: (r) => r.group,
      className: 'whitespace-nowrap',
    },
    {
      key: 'qty',
      header: 'In stock',
      align: 'right',
      cell: (r) => (
        <span className={cx('tabular-nums', r.qty < 0 && 'font-semibold text-destructive')}>
          {r.qtyText.replace(/^-/, '−')}
        </span>
      ),
      sortValue: (r) => r.qty,
      exportValue: (r) => r.qty,
    },
    {
      key: 'reorder',
      header: 'Reorder at',
      align: 'right',
      info: 'The reorder level set on the item in Tally. Below this, buy or make more.',
      cell: (r) => (r.reorderLevel === null ? '—' : `${r.reorderLevel} ${r.unit}`),
      sortValue: (r) => r.reorderLevel ?? -1,
    },
    {
      key: 'rate',
      header: 'Rate',
      align: 'right',
      info: 'Value of one unit (the stock valuation rate in Tally).',
      cell: (r) => <Money value={r.rate} />,
      sortValue: (r) => r.rate,
    },
    {
      key: 'value',
      header: 'Value',
      align: 'right',
      mobile: 'value',
      cell: (r) => <Money value={Math.round(r.value)} className="font-semibold" />,
      sortValue: (r) => r.value,
    },
    {
      key: 'badge',
      header: 'Alert',
      info: 'Below zero: more was sold or used than was bought or made (an entry is missing or wrong). Low: at or below the reorder level. Out of stock: none left.',
      mobile: 'meta',
      cell: (r) =>
        r.badge ? (
          <Pill tone={BADGE_TONE[r.badge]} title={r.badgeText ?? undefined}>
            {BADGE_WORD[r.badge]}
          </Pill>
        ) : null,
      sortValue: (r) => (r.badge === 'negative' ? 3 : r.badge === 'low' ? 2 : r.badge === 'none' ? 1 : 0),
      exportValue: (r) => r.badgeText ?? '',
    },
    {
      key: 'moved',
      header: 'Last moved',
      cell: (r) =>
        r.lastVoucherHref ? (
          <A href={r.lastVoucherHref} className="font-normal">
            <MovedText text={r.lastMovedText} />
          </A>
        ) : (
          <MovedText text={r.lastMovedText} />
        ),
      sortValue: (r) => r.lastMoved ?? '',
      exportValue: (r) => r.lastMoved ?? '',
    },
  ];
  const empty = !vm.totals.items;

  return (
    <Shell frame={vm.frame}>
      <Figures items={vm.summary} />
      {empty ? (
        <Card>
          <EmptyState
            title="No stock items yet"
            description="Stock appears here once stock items are created in the accounts app (Inventory masters) and purchases or sales carry quantities."
          />
        </Card>
      ) : (
        <>
          <Sentences items={vm.sentences} />
          <div className="grid gap-4">
            <Card>
              <RankedBars
                title="Stock value by group"
                info="What the stock in each stock group is worth today, at Tally’s valuation rate."
                summary={
                  vm.groups.length
                    ? `${vm.groups[0]!.name} holds ${pct(vm.groups[0]!.share)} of the stock value.`
                    : 'No stock value to show.'
                }
                items={vm.groups.map((g) => ({
                  key: g.id,
                  label: g.name,
                  value: g.value,
                  note: `${g.items} items`,
                }))}
                color={3}
                limit={8}
              />
            </Card>
            <Card
              title="Every item"
              info="Quantity and value of each stock item on this date. Low = at or below its reorder level; below zero means more was sold than was bought or made."
              actions={
                <nav aria-label="Sort items" className="flex flex-wrap items-center gap-1 text-xs">
                  <span className="text-muted-foreground">Sort:</span>
                  {vm.sorts.map((s) => (
                    <A
                      key={s.id}
                      href={s.href}
                      className={cx(
                        'rounded-md px-2 py-1 font-normal',
                        s.active ? 'bg-foreground text-background hover:no-underline' : 'hover:bg-muted',
                      )}
                    >
                      <span aria-current={s.active ? 'true' : undefined}>{s.label}</span>
                    </A>
                  ))}
                </nav>
              }
            >
              <Chips chips={vm.chips} label="Show items" className="mb-3" />
              <DataList
                rows={vm.rows}
                rowKey={(r) => r.id}
                rowHref={(r) => r.href}
                columns={cols}
                searchText={(r) => `${r.name} ${r.group} ${r.category}`}
                searchPlaceholder="Search item or group"
                exportName="Stock"
                urlKey="s"
                empty={<EmptyState title="Nothing here" description={vm.empty} />}
              />
              {vm.truncated ? <Truncated shown={vm.rows.length} total={vm.total} /> : null}
            </Card>
          </div>
        </>
      )}
    </Shell>
  );
}

/** "30 days ago (12 Nov 2026)" → the relative day on one line, the date under it (no ragged wrapping). */
function MovedText({ text }: { text: string }) {
  const m = /^(.*) \((.*)\)$/.exec(text);
  if (!m) return <>{text}</>;
  return (
    <span className="inline-flex flex-col whitespace-nowrap">
      <span>{m[1]}</span>
      <span className="text-xs text-muted-foreground">{m[2]}</span>
    </span>
  );
}
