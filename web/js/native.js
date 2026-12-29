// Wrapper for the Android bridge (window.MyManNative). `native` is null in a plain browser/PWA: every caller must handle that.
const raw = globalThis.MyManNative ?? null;
const json = (s, fallback) => { try { return JSON.parse(s); } catch { return fallback; } };
export const native = raw && {
  loadState: () => json(raw.loadState(), null),
  saveState: (state) => raw.saveState(JSON.stringify(state)),
  openUri: (uri) => raw.openUri(uri),
  hasContacts: () => raw.hasContacts(),
  requestContacts: () => raw.requestContacts(),
  searchContacts: (q) => json(raw.searchContacts(q), []),
  contactPhoto: (key) => raw.contactPhoto(key),
  appVersion: () => raw.appVersion(),
  autoCheck: () => raw.autoCheck(),
  setAutoCheck: (on) => raw.setAutoCheck(on),
  checkUpdate: () => raw.checkUpdate(),
  installUpdate: () => raw.installUpdate(),
  indicatorSettings: () => json(raw.indicatorSettings(), {}),
  setIndicatorSettings: (o) => raw.setIndicatorSettings(JSON.stringify(o)),
  indicators: () => json(raw.indicators(), {}),
  clearIndicators: () => raw.clearIndicators(),
  lastContacts: () => json(raw.lastContacts(), {}),
  permissions: () => json(raw.permissions(), {}),
  requestCallLog: () => raw.requestCallLog(),
  openNotificationAccess: () => raw.openNotificationAccess(),
  pairedDevices: () => json(raw.pairedDevices(), { granted: false, devices: [] }),
  requestPermission: (name) => raw.requestPermission(name),
  openAppSettings: () => raw.openAppSettings(),
  openInstallSettings: () => raw.openInstallSettings(),
  openBatterySettings: () => raw.openBatterySettings(),
  openNotificationSettings: () => raw.openNotificationSettings(),
  lockStatus: () => json(raw.lockStatus(), { available: false, enabled: false }),
  setLock: (on) => raw.setLock(on),
  widgets: () => json(raw.widgets(), []),
  pickWidgetPicture: (id) => raw.pickWidgetPicture(id),
  removeWidgetPicture: (id) => raw.removeWidgetPicture(id),
  saveWidget: (id, cfg) => raw.saveWidget(id, JSON.stringify(cfg)),
  canPinWidget: () => raw.canPinWidget(),
  pinWidget: (kind = 'large') => raw.pinWidget(kind),
  saveBackupFile: (text) => raw.saveBackupFile(text),
  pickBackupFile: () => raw.pickBackupFile(),
  pendingWidget: () => raw.pendingWidget(),
  openDriving: () => raw.openDriving(),
  shareText: (text) => raw.shareText(text),
  findContactKey: (phone) => raw.findContactKey(phone),
};
/** Native tells the page about async results (permission answers) through this one hook. */
const handlers = new Set();
globalThis.__myManEvent = (name, value) => handlers.forEach((f) => f(name, value));
export const onNativeEvent = (f) => { handlers.add(f); return () => handlers.delete(f); };
