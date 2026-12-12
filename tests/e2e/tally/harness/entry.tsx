/**
 * Fast test harness for /admin/tally: the same TallyApp + CSS as
 * app/[locale]/(tally)/admin/tally/{layout,page}.tsx, bundled by esbuild
 * instead of compiled on demand by `next dev`. Local mode by default (no Supabase).
 * See ./serve.mjs.
 */
import { createRoot } from 'react-dom/client';
import '@/components/tally/styles/base.css';
import '@/components/tally/styles/forms.css';
import '@/components/tally/styles/reports.css';
import '@/components/tally/styles/vouchers.css';
import { TallyPwa } from '@/components/tally/pwa/TallyPwa';
import { configureTallyEvents } from '@/components/tally/core/events';
import { TallyApp } from '@/components/tally/TallyApp';
import { BRAND_EMBLEM } from '@/lib/brand';
import { fakeEventRpc, fakeRemote } from './fake-remote';

/**
 * URL flags:
 *   `?pwa`          registers the offline-app service worker (pwa.spec.ts)
 *   `?cloud=<ns>`   cloud mode against the fake cloud namespace <ns> (cloud-sync.spec.ts)
 */
const flags = new URLSearchParams(location.search);
const cloud = flags.get('cloud');
const remote = cloud ? fakeRemote(cloud) : undefined;
// Activity events (Insights) go to the same fake cloud; Supabase is not configured in the harness.
if (cloud) configureTallyEvents({ configured: true, rpc: fakeEventRpc(cloud) });

createRoot(document.getElementById('root')!).render(
  <div className="tally-root">
    {flags.has('pwa') ? <TallyPwa enabled /> : null}
    <TallyApp
      userKey={cloud ? `harness-${cloud}` : 'local'}
      mode={cloud ? 'cloud' : 'local'}
      remote={remote}
      brand="Harness Garments"
      logo={BRAND_EMBLEM.src}
      user={
        cloud ? { name: 'Harness Accountant', email: 'accounts@example.test' } : { name: 'Guest', email: '' }
      }
    />
  </div>,
);
