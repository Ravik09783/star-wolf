'use client';

/**
 * Customer / supplier statement in plain words (/admin/insights/sales/statement/<id>): opening balance,
 * every bill and payment with the running balance, closing balance and overdue bills. Laid out like a
 * document so it prints cleanly; share by WhatsApp or e-mail.
 */
import { Mail, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { Card, EmptyState, InfoTip, Money, Shell, When } from '@/components/insights/ui';
import { day, inr, num } from '@/lib/insights/format';
import type { StatementVM } from '@/lib/insights/views/sales';
import { SentenceList, StatusPill, TextLink } from './b/parts';

const ACTION =
  'inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-sm font-medium hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function StatementView({ vm }: { vm: StatementVM }) {
  const now = vm.frame.now;
  const owesWord = vm.side === 'customer' ? 'owes you' : 'you owe';
  const balanceWord = (n: number) =>
    Math.abs(n) < 0.5
      ? 'nothing'
      : n > 0
        ? `${inr(n)} (${vm.side === 'customer' ? 'they owe you' : 'you owe them'})`
        : `${inr(-n)} (${vm.side === 'customer' ? 'you owe them' : 'they owe you'})`;
  const subject = `Statement of account: ${vm.partyName} (${day(vm.from)} to ${day(vm.to)})`;
  return (
    <Shell
      frame={vm.frame}
      actions={
        <>
          <a
            className={ACTION}
            href={`https://wa.me/?text=${encodeURIComponent(vm.shareText)}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            WhatsApp
          </a>
          <a
            className={ACTION}
            href={`mailto:${vm.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(vm.shareText)}`}
          >
            <Mail className="size-4" aria-hidden="true" />
            E-mail
          </a>
        </>
      }
    >
      <article className="rounded-xl border border-border bg-card p-5 shadow-soft sm:p-7 print:border-0 print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Statement of account
            </p>
            <h2 className="mt-1 font-sans text-xl font-semibold tracking-tight sm:text-2xl">
              <Link href={vm.partyHref} className="hover:underline">
                {vm.partyName}
              </Link>
            </h2>
            <p className="mt-1 whitespace-pre-line text-sm leading-6 text-muted-foreground">
              {[vm.address, vm.phone && `Phone ${vm.phone}`, vm.email, vm.gstin && `GSTIN ${vm.gstin}`]
                .filter(Boolean)
                .join('\n') || 'No address saved in Tally.'}
            </p>
          </div>
          <div className="text-sm leading-6 sm:text-right">
            <p className="font-semibold">{vm.company.name}</p>
            {vm.company.address ? (
              <p className="whitespace-pre-line text-muted-foreground">{vm.company.address}</p>
            ) : null}
            {vm.company.gstin ? <p className="text-muted-foreground">GSTIN {vm.company.gstin}</p> : null}
            <p className="mt-1 font-medium">
              {day(vm.from)} to {day(vm.to)}
            </p>
          </div>
        </header>

        <dl className="grid grid-cols-2 gap-4 border-b border-border py-5 sm:grid-cols-4">
          {[
            {
              label: 'Opening balance',
              value: vm.opening,
              info: `What ${vm.partyName} ${owesWord === 'owes you' ? 'owed you' : 'you owed'} on ${day(vm.from)}.`,
            },
            {
              label: vm.side === 'customer' ? 'Billed' : 'Their bills',
              value: vm.billed,
              info: 'Bills in the period (adds to the balance).',
            },
            {
              label: vm.side === 'customer' ? 'Paid / returned' : 'You paid / returned',
              value: vm.paid,
              info: 'Payments, returns and other credits in the period (lower the balance).',
            },
            {
              label: 'Closing balance',
              value: vm.closing,
              info: `What ${vm.partyName} ${owesWord === 'owes you' ? 'owes you' : 'you owe'} on ${day(vm.to)}.`,
            },
          ].map((f) => (
            <div key={f.label} className="min-w-0">
              <dt className="flex items-center gap-1 text-xs text-muted-foreground">
                {f.label}
                <InfoTip text={f.info} />
              </dt>
              <dd className="mt-0.5 font-sans text-lg font-semibold tabular-nums">
                <Money value={f.value} />
              </dd>
            </div>
          ))}
        </dl>

        <section className="pt-5" aria-label="Entries">
          {vm.lines.length ? (
            <>
              <table className="hidden w-full text-sm sm:table print:table">
                <caption className="sr-only">
                  Every bill and payment in the period with the balance after it
                </caption>
                <thead className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr className="border-b border-border">
                    <th scope="col" className="py-2 pr-3 font-medium">
                      Date
                    </th>
                    <th scope="col" className="py-2 pr-3 font-medium">
                      What happened
                    </th>
                    <th scope="col" className="py-2 pr-3 text-right font-medium">
                      Amount
                    </th>
                    <th scope="col" className="py-2 text-right font-medium">
                      Balance
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border/70">
                    <td className="whitespace-nowrap py-2 pr-3 align-top text-muted-foreground">
                      {day(vm.from)}
                    </td>
                    <td className="py-2 pr-3 align-top" colSpan={2}>
                      Opening balance
                    </td>
                    <td className="py-2 text-right align-top font-medium tabular-nums">{inr(vm.opening)}</td>
                  </tr>
                  {vm.lines.map((l, i) => (
                    <tr key={`${l.voucherId}-${i}`} className="border-b border-border/70">
                      <td className="whitespace-nowrap py-2 pr-3 align-top text-muted-foreground">
                        <When value={l.date} now={now} showRelative={false} compact />
                      </td>
                      <td className="py-2 pr-3 align-top">
                        <TextLink href={l.href}>{l.label}</TextLink>
                        <p className="text-xs leading-5 text-muted-foreground">{l.sentence}</p>
                      </td>
                      <td className="whitespace-nowrap py-2 pr-3 text-right align-top">
                        <Money value={l.amount} sign tone={l.amount < 0 ? 'in' : 'none'} />
                      </td>
                      <td className="whitespace-nowrap py-2 text-right align-top tabular-nums">
                        {inr(l.balance)}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td className="whitespace-nowrap py-3 pr-3 text-muted-foreground">{day(vm.to)}</td>
                    <td className="py-3 pr-3 font-semibold" colSpan={2}>
                      Closing balance
                    </td>
                    <td className="py-3 text-right font-semibold tabular-nums">{inr(vm.closing)}</td>
                  </tr>
                </tbody>
              </table>
              <ol className="divide-y divide-border text-sm sm:hidden print:hidden" aria-label="Entries">
                <li className="flex justify-between gap-3 py-2.5">
                  <span>Opening balance · {day(vm.from)}</span>
                  <span className="font-medium tabular-nums">{inr(vm.opening)}</span>
                </li>
                {vm.lines.map((l, i) => (
                  <li key={`${l.voucherId}-${i}`} className="py-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="min-w-0">
                        <TextLink href={l.href}>{l.label}</TextLink>
                        <span className="block text-xs text-muted-foreground">{day(l.date)}</span>
                      </span>
                      <Money value={l.amount} sign tone={l.amount < 0 ? 'in' : 'none'} className="shrink-0" />
                    </div>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{l.sentence}</p>
                    <p className="mt-0.5 text-right text-xs tabular-nums text-muted-foreground">
                      Balance {inr(l.balance)}
                    </p>
                  </li>
                ))}
                <li className="flex justify-between gap-3 py-2.5 font-semibold">
                  <span>Closing balance · {day(vm.to)}</span>
                  <span className="tabular-nums">{inr(vm.closing)}</span>
                </li>
              </ol>
            </>
          ) : (
            <EmptyState
              title="No bills or payments in this period"
              description={`The balance stayed at ${balanceWord(vm.opening)}. Pick a longer period above to see older entries.`}
            />
          )}
          <p className="mt-3 text-xs text-muted-foreground">
            “+” adds to what {vm.side === 'customer' ? 'the customer owes you' : 'you owe the supplier'}; “−”
            lowers it. Closing balance: {balanceWord(vm.closing)}.
          </p>
        </section>
      </article>

      {vm.overdueBills.length ? (
        <Card
          title={`Overdue bills (${num(vm.overdueBills.length)})`}
          info="Bills past their due date that are still not fully paid."
        >
          <ul className="divide-y divide-border">
            {vm.overdueBills.map((b) => (
              <li
                key={`${b.name}-${b.date}`}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
              >
                <span className="min-w-0">
                  <TextLink href={b.href}>Bill {b.name}</TextLink>
                  <span className="text-muted-foreground">
                    {' '}
                    · {day(b.date)}
                    {b.dueDate ? `, due ${day(b.dueDate)}` : ''}
                  </span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <StatusPill tone="bad">{`${num(b.days)} ${b.days === 1 ? 'day' : 'days'} late`}</StatusPill>
                  <Money value={b.amount} className="font-semibold" />
                </span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <SentenceList sentences={vm.sentences} />
    </Shell>
  );
}
