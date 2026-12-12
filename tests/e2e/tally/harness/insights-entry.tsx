/**
 * Owner insights in the esbuild harness (/admin/insights*): renders renderInsightsRoute(url) the way
 * the admin layout would (same <main> width and padding), with full-page navigation instead of the Next router.
 */
import { createRoot } from 'react-dom/client';
import { renderInsightsRoute } from './insights-routes';

// useNavigate() (components/insights/ui/navigate.ts): location.assign, so the route re-renders.
globalThis.__insightsHardNav = true;

createRoot(document.getElementById('root')!).render(
  <div className="insights-root min-h-screen bg-background">
    <main className="mx-auto w-full max-w-[1500px] px-4 py-6 lg:px-8 lg:py-8">
      {renderInsightsRoute(new URL(window.location.href))}
    </main>
  </div>,
);
