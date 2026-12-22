// he + en string maps and t(). Hebrew first; parity enforced by tests/i18n.test.js.
export const STRINGS = {
  he: { appName: 'myMan', tagline: 'האנשים הקרובים שלי, במרחק לחיצה', soon: 'האפליקציה בבנייה. בקרוב: מועדפים, קבוצות ווידג׳ט.', version: 'גרסה' },
  en: { appName: 'myMan', tagline: 'My closest people, one tap away', soon: 'Under construction. Coming soon: favourites, groups and the widget.', version: 'Version' },
};
export const LANG = (navigator.language || 'he').toLowerCase().startsWith('en') ? 'en' : 'he';
export const t = (k, lang = LANG) => STRINGS[lang]?.[k] ?? STRINGS.he[k] ?? k;
