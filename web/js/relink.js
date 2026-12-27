// After a restore / setup import on Android: re-link people to this device's contacts (photos) by phone number.
import { native } from './native.js';
export function relink(state) {
  if (!native || !native.hasContacts()) return state;
  return { ...state, people: state.people.map((p) => (p.contactKey || !p.phones[0] ? p : { ...p, contactKey: native.findContactKey(p.phones[0]) || '' })) };
}
