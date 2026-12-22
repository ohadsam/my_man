// Pure: turns (person, action) into the one link the phone should open; run() opens it through the bridge or the browser.
import { native } from './native.js';
export const DEFAULT_REGION = '972';   // assumption (owner is in Israel): numbers starting with a single 0 get this country code for WhatsApp links
const digits = (s) => String(s).replace(/\D/g, '');
export function waNumber(phone, region = DEFAULT_REGION) {
  const d = digits(phone); if (!d) return '';
  if (String(phone).trim().startsWith('+')) return d;
  if (d.startsWith('00')) return d.slice(2);
  return d.startsWith('0') ? region + d.slice(1) : d;
}
/** WhatsApp call/video have no public link: they open the person's chat (one more tap there). */
export function uriFor(action, person, region = DEFAULT_REGION) {
  const phone = String(person.phones[0] ?? '').replace(/[^\d+*#]/g, ''); const mail = person.emails[0];
  switch (action) {
    case 'call': return phone ? `tel:${phone}` : null;
    case 'sms': return phone ? `sms:${phone}` : null;
    case 'email': return mail ? `mailto:${mail}` : null;
    case 'whatsapp': case 'whatsappCall': case 'whatsappVideo': { const n = phone && waNumber(phone, region); return n ? `https://wa.me/${n}` : null; }
    default: return null;
  }
}
export function run(person, action = person.action) {
  const uri = uriFor(action, person); if (!uri) return false;
  if (native) return native.openUri(uri);
  if (uri.startsWith('https:')) window.open(uri, '_blank', 'noopener,noreferrer'); else location.href = uri;
  return true;
}
