import type { GotoEntry, ScreenRegistry } from '../../core/screens';
import { CompanyAlter, CompanyChange, CompanyCreate, CompanySelect, CompanyShut } from './CompanyScreens';

// Company Features (F11, screen id 'features') lives in the utilities area; Company
// Creation opens it with params { created: true } after saving a new company.
// Several companies can be loaded at once: F3 Change, Alt+F3 Select, Ctrl+F3 Shut (see ./loaded.ts).
export const screens: ScreenRegistry = {
  'company.create': { title: 'Company Creation', component: CompanyCreate },
  'company.alter': { title: 'Company Alteration', component: CompanyAlter, needsCompany: true },
  'company.select': { title: 'Select Company', component: CompanySelect },
  'company.change': { title: 'Change Company', component: CompanyChange },
  'company.shut': { title: 'Shut Company', component: CompanyShut },
};

export const gotoEntries: GotoEntry[] = [
  { label: 'Create Company', group: 'Company', screen: 'company.create', keywords: 'new company' },
  { label: 'Alter Company', group: 'Company', screen: 'company.alter', keywords: 'edit company gstin pan' },
  {
    label: 'Select Company',
    group: 'Company',
    screen: 'company.select',
    keywords: 'open load company alt+f3 sample',
  },
  {
    label: 'Change Company',
    group: 'Company',
    screen: 'company.change',
    keywords: 'switch loaded company f3',
  },
  {
    label: 'Shut Company',
    group: 'Company',
    screen: 'company.shut',
    keywords: 'close loaded company ctrl+f3',
  },
];
