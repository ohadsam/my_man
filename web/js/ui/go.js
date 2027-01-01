// One place that knows how to open every destination of the registry (js/destinations.js): used by Settings rows, global search and the tip cards.
import { getState } from '../store.js';
import { native } from '../native.js';
import { personForm, groupManager } from './dialogs.js';
import { contactPicker } from './contacts.js';
import { openGallery } from './gallery.js';
import { openIndicators } from './indicators.js';
import { openPermissions } from './permissions.js';
import { openCars } from './cars.js';
import { openFamily } from './family.js';
import { openPrivacy } from './privacy.js';
import { openLook, openLanguage, openEmergency, openQuiet, openBackup, openUpdates, openAbout } from './settings.js';

const OPEN = {
  groups: () => groupManager(getState), emergency: openEmergency, gallery: () => openGallery(), look: openLook, language: openLanguage, calls: openIndicators, quiet: openQuiet,
  permissions: openPermissions, cars: () => openCars(), family: () => openFamily(), backup: openBackup, privacy: openPrivacy, updates: openUpdates, about: openAbout,
};
export function openDestination(id, nav) {
  if (id === 'widgets') return nav.go('widgets');
  if (id === 'addPerson') { nav.go('people'); return personForm(getState(), null, {}); }
  if (id === 'contacts') { nav.go('people'); return native ? contactPicker(getState(), getState().groups[0].id) : null; }
  if (id === 'driving') return native?.openDriving();
  return OPEN[id]?.();
}
