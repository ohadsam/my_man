// Widget looks. IDs, colours and limits mirror android/.../WidgetStyle.kt (a unit test keeps the two lists identical).
export const WIDGET_THEMES = [
  { id: 'auto', bg: 'linear-gradient(135deg,#F7F7FC 50%,#14172B 50%)', ink: '#1B1F3B', muted: '#565A78', accent: '#C8412F' },
  { id: 'light', bg: '#F7F7FC', ink: '#1B1F3B', muted: '#565A78', accent: '#C8412F' },
  { id: 'dark', bg: '#14172B', ink: '#F2F3FA', muted: '#B5B9D6', accent: '#FF8573' },
  { id: 'sunset', bg: 'linear-gradient(135deg,#FF8A65,#B5179E)', ink: '#FFFFFF', muted: '#FFE9E0', accent: '#FFFFFF' },
  { id: 'ocean', bg: 'linear-gradient(135deg,#1FB5A8,#0F4C81)', ink: '#FFFFFF', muted: '#E3F6FA', accent: '#FFFFFF' },
  { id: 'forest', bg: 'linear-gradient(135deg,#2E7D4F,#0F2E20)', ink: '#F1FBF4', muted: '#BFE3CC', accent: '#FFD166' },
  { id: 'glass', bg: 'linear-gradient(135deg,#3b4170,#101426)', ink: '#FFFFFF', muted: '#E0E3F5', accent: '#FF8573' },
];
export const WIDGET_THEME_IDS = WIDGET_THEMES.map((x) => x.id);
export const WIDGET_SIZES = ['comfortable', 'compact'];
export const WIDGET_MODES = ['tabs', 'folders'];
export const MAX_WIDGET_TITLE = 20;
export const MAX_DESIGNS = 12;
/** "#RRGGBB" upper-cased, or '' (mirrors WidgetStyle.normColor). */
export const normColor = (c) => (/^#[0-9a-f]{6}$/i.test(String(c ?? '').trim()) ? String(c).trim().toUpperCase() : '');
export const DEFAULT_CUSTOM = '#2F6FED';
/** Readable text colours for an own background colour (mirrors WidgetStyle.lookFor: dark text on a light colour, light text on a dark one). */
export function customLook(hex) {
  const v = parseInt(normColor(hex).slice(1) || '000000', 16); const r = (v >> 16) & 255; const g = (v >> 8) & 255; const b = v & 255;
  const light = (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
  return light ? { bg: normColor(hex), ink: '#1B1F3B', muted: '#565A78', accent: '#C8412F', dark: false } : { bg: normColor(hex), ink: '#FFFFFF', muted: '#E3E6F5', accent: '#FFFFFF', dark: true };
}
