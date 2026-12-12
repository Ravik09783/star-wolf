import { Card, EmptyState } from '@/components/insights/ui';

/** Shown instead of a page when the books cannot be loaded (no cloud company yet, database down…). */
export function Unavailable({ message, demoHref }: { message: string; demoHref?: string }) {
  return (
    <Card>
      <EmptyState
        title="Your books are not here yet"
        description={message}
        action={demoHref ? { label: 'See how it looks with demo data', href: demoHref } : undefined}
      />
    </Card>
  );
}
