// Pure: which permissions a turned-on feature is missing. Feeds the banner on the main screen and the markers on the Permissions screen.
// `perms` = native.permissions() (booleans), `ind` = indicator settings, `cars` = saved cars.
/** @returns {{key:string, feature:string, perm:string}[]} perm is a key of native.permissions(); feature is an i18n key. */
export function missing(perms, ind, cars) {
  const out = []; const need = (feature, perm) => { if (perms[perm] === false) out.push({ key: `${feature}:${perm}`, feature, perm }); };
  if (ind?.enabled) { if (ind.calls) need('featIndCalls', 'callLog'); if ((ind.sms || ind.wa) && perms.messages !== false) need('featIndMsgs', 'notifications'); }
  const watched = (cars ?? []).filter((c) => c.device);
  if (watched.length) { need('featCars', 'bluetooth'); need('featCars', 'postNotifications'); if (perms.bluetooth !== false && perms.carWatch === false) out.push({ key: 'featCars:carWatch', feature: 'featCars', perm: 'carWatch' }); }
  return out;
}
