'use client';

/**
 * Several companies loaded at once, as in TallyPrime:
 *   F3       Change Company: pick among the loaded companies (Select Company when only one is loaded)
 *   Alt+F3   Select Company: load another company from all companies (the loaded ones stay loaded)
 *   Ctrl+F3  Shut Company: pick which loaded company to close (shuts at once when only one is loaded)
 * Used by the Shell's keys and the Alt+K Company menu.
 */
import { confirmDiscard, type Nav, type TallyApp } from '../../core/app';

const topScreen = (nav: Nav) => nav.stack[nav.stack.length - 1]?.screen;

/** F3: Change Company among the loaded companies; Select Company when one or none is loaded. */
export function changeCompany(app: TallyApp, nav: Nav): void {
  const screen = app.loadedCompanies.length > 1 ? 'company.change' : 'company.select';
  const top = topScreen(nav);
  if (top !== screen && top !== 'company.select') nav.push(screen);
}

/** Ctrl+F3: with several loaded, choose which to shut; with one, shut it now. */
export function shutCompanyKey(app: TallyApp, nav: Nav): void {
  if (app.loadedCompanies.length > 1) {
    if (topScreen(nav) !== 'company.shut') nav.push('company.shut');
    return;
  }
  if (app.companyId) shutLoadedCompany(app, nav, app.companyId);
}

/** Shut one loaded company. Shutting the current one drops every open screen, so unsaved input asks "Quit?" first. */
export function shutLoadedCompany(app: TallyApp, nav: Nav, id: string): void {
  if (id !== app.companyId) {
    app.shutCompany(id);
    return;
  }
  void confirmDiscard(app, nav.stack).then((ok) => {
    if (!ok) return;
    app.shutCompany(id);
    nav.home();
  });
}
