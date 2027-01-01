// e2e: people + groups flows in he/light and en/dark at 320 px; axe zero violations on every screen; no console errors; screenshots from the journey.
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { serve } from '../scripts/serve.mjs';
const SHOTS = process.env.SHOTS_DIR; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const server = await serve('web', 8099);
async function shotsOf(pg, name) { if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${name}.png` }); }
async function noScrollOn(pg, at, where) { const over = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (over > 1) fail(at(`horizontal scroll at ${where}: ${over}px`)); }
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const AXE = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
let bad = 0; const fail = (m) => { console.error('✖', m); bad++; };
const T = { he: { emergencyWho: 'איש קשר לחירום', textXl: 'ענק', textNormal: 'רגיל', soundLabel: 'צלילים עדינים בלחיצה', seasonLabel: 'ערכת עונה או חג', winter: 'חורף', seasonOff: 'כבוי', family: 'משפחה ושיתוף', modeDark: 'כהה', accentViolet: 'סגול', modeAuto: 'לפי הטלפון', accentCoral: 'אלמוג', add: 'הוספת איש', save: 'שמירה', groups: 'קבוצות', family: 'משפחה', friends: 'חברים', work: 'עבודה', menu: 'תפריט', settings: 'הגדרות', wManager: 'ניהול ווידג׳טים', wSaveDesign: 'שמירה כעיצוב', wDesigns: 'עיצובים שמורים', gallery: 'גלריית דמויות ואנימציות', lookTitle: 'מראה', backupRow: 'גיבוי והעברה למכשיר חדש', timedTitle: 'פעולה לפי שעה ביום', defaultAction: 'פעולת ברירת מחדל', moveTo: 'העברה לקבוצה', familyRow: 'משפחה ושיתוף', languageRow: 'שפה ואזור', noLook: 'בוחרים את האנשים אחרי ההוספה', close: 'סגירה', needName: 'כתבו שם', newGroup: 'קבוצה חדשה', remove: 'הסרה', del: 'מחיקת הקבוצה' },
            en: { emergencyWho: 'Emergency contact', textXl: 'Extra large', textNormal: 'Normal', soundLabel: 'Soft tap sounds', seasonLabel: 'Season or holiday theme', winter: 'Winter', seasonOff: 'Off', family: 'Family and sharing', modeDark: 'Dark', accentViolet: 'Violet', modeAuto: 'Follow phone', accentCoral: 'Coral', add: 'Add person', save: 'Save', groups: 'Groups', family: 'Family', friends: 'Friends', work: 'Work', menu: 'Menu', settings: 'Settings', wManager: 'Manage widgets', wSaveDesign: 'Save as design', wDesigns: 'Saved designs', gallery: 'Characters and animations gallery', lookTitle: 'Look', backupRow: 'Backup and move to a new device', timedTitle: 'Action by time of day', defaultAction: 'Default action', moveTo: 'Move to group', familyRow: 'Family and sharing', languageRow: 'Language and region', noLook: 'you choose the people after adding it', close: 'Close', needName: 'Enter a name', newGroup: 'New group', remove: 'Remove', del: 'Delete group' } };

for (const [lang, theme] of [['he', 'light'], ['en', 'dark']]) {
  const L = T[lang]; const at = (m) => `${lang}/${theme}: ${m}`;
  const ctx = await browser.newContext({ locale: lang, colorScheme: theme, viewport: { width: 320, height: 640 } });
  if (lang === 'en') await ctx.addInitScript(() => localStorage.setItem('myman.lang', 'en'));
  await ctx.addInitScript(() => { if (!sessionStorage.getItem('e2e.welcome')) localStorage.setItem('myman.welcome', '1'); });
  const page = await ctx.newPage(); const errs = [];
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text())); page.on('pageerror', (e) => errs.push(String(e)));
  const shot = async (n) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${lang}-${n}.png` }); };
  // TalkBack: every control a person can reach has a spoken name (aria-label, label, text, title or placeholder)
  const spoken = async (where) => { const bad = await page.evaluate(() => [...document.querySelectorAll('dialog[open] :is(button,[role=radio],[role=tab],input,select,textarea), main :is(button,[role=radio],[role=tab],input,select,textarea)')].filter((e) => !e.closest('[hidden]') && e.type !== 'hidden').filter((e) => !(e.getAttribute('aria-label') || e.labels?.[0]?.textContent || e.textContent || e.title || e.placeholder || '').trim()).map((e) => e.outerHTML.slice(0, 90)));
    if (bad.length) fail(at(`unnamed controls at ${where}: ${bad.join(' | ')}`)); };
  const axe = async (where) => { await page.evaluate(AXE); const r = await page.evaluate(() => axe.run()); if (r.violations.length) fail(at(`axe at ${where}: ${r.violations.map((v) => v.id + ' ' + v.nodes.map((n) => n.target).join('|'))}`)); };
  const noScroll = async (where) => { if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fail(at(`horizontal scroll at 320px (${where})`)); };
  const tab = (name) => page.getByRole('tab', { name: new RegExp(name) });
  const names = () => page.locator('.person .pname').allTextContents();

  // first-run welcome: shown once while the list is empty, three steps, remembered afterwards
  await page.goto('http://localhost:8099/'); await page.evaluate(() => { sessionStorage.setItem('e2e.welcome', '1'); localStorage.removeItem('myman.welcome'); }); await page.reload(); await page.waitForSelector('dialog[open] ol.steps');
  if ((await page.locator('dialog[open] ol.steps li').count()) !== 3) fail(at('welcome has three steps')); await axe('welcome'); await spoken('welcome'); await shot('0-welcome');
  await page.locator('dialog[open] .btn.primary').click(); await page.reload(); await page.waitForSelector('h1'); await page.waitForTimeout(500);
  if (await page.locator('dialog[open]').count()) fail(at('welcome is not shown twice'));
  await page.goto('http://localhost:8099/'); await page.waitForSelector('h1');
  await axe('empty home'); await noScroll('empty'); await shot('1-empty');

  // add: validation, then 3 people
  await page.getByRole('button', { name: L.add }).click(); await page.getByRole('button', { name: L.save }).click();
  if (!(await page.getByRole('alert').textContent()).includes(L.needName)) fail(at('name validation'));
  await axe('add dialog'); await noScroll('add dialog'); await shot('2-add');
  const addP = async (name, phone) => { if (!(await page.locator('dialog[open]').count())) await page.getByRole('button', { name: L.add }).click(); await page.locator('dialog input[type=text]').fill(name); await page.locator('dialog input[type=tel]').fill(phone); await page.getByRole('button', { name: L.save }).click(); };
  await page.locator('dialog .avatar-grid button').first().click(); await page.locator('dialog .ring-grid button').nth(2).click(); await addP(lang === 'he' ? 'משה כהן' : 'Moshe Cohen', '050-123 4567');
  await addP('Dana', '054 987 6543'); await addP('Avi', '052 111 2222');
  if ((await names()).length !== 3) fail(at(`3 people, got ${await names()}`)); if ((await page.locator('.tab').count()) !== 3) fail(at('3 default groups'));
  await axe('list'); await noScroll('list'); await shot('3-list');
  // birthday today: banner with a greeting button + cake next to the name; cleared again afterwards
  await page.evaluate(() => { const k = 'myman.state.v1'; const st = JSON.parse(localStorage.getItem(k)); const n = new Date(); st.people[0].birthday = String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); localStorage.setItem(k, JSON.stringify(st)); });
  await page.reload(); await page.waitForSelector('.person');
  if ((await page.locator('.bday-row').count()) !== 1 || (await page.locator('.person .bday[role=img]').count()) !== 1) fail(at('birthday banner and cake shown once'));
  await axe('birthday banner'); await shot('3c-birthday');
  await page.evaluate(() => { const k = 'myman.state.v1'; const st = JSON.parse(localStorage.getItem(k)); st.people[0].birthday = ''; localStorage.setItem(k, JSON.stringify(st)); }); await page.reload(); await page.waitForSelector('.person');
  await addP('Eli', '053 000 1111');                                          // 4 people -> the search box appears
  await page.locator('.find').fill('dan'); if ((await names()).join() !== 'Dana') fail(at(`search finds Dana only, got ${await names()}`));
  if (await page.locator('.tabbar').isVisible()) fail(at('tabs hidden while searching')); await shot('3d-search');
  await page.locator('.find').fill('0530001'); if ((await names()).join() !== 'Eli') fail(at('search by phone digits'));
  await page.locator('.find').fill('zzz'); if (!(await page.locator('p.hint[role=status]').isVisible())) fail(at('no results message'));
  await axe('search'); await page.locator('.find').fill(''); if ((await names()).length !== 4) fail(at('clearing search shows the group again')); if (!(await page.locator('.tabbar').isVisible())) fail(at('tabs back'));
  await page.evaluate(() => { const k = 'myman.state.v1'; const st = JSON.parse(localStorage.getItem(k)); st.people = st.people.filter((p) => p.name !== 'Eli'); localStorage.setItem(k, JSON.stringify(st)); }); await page.reload(); await page.waitForSelector('.person');
  // art: animated character (frames really advance), profile ring, motion switch, gallery
  await page.waitForSelector('.person .sprite'); const pos = () => page.evaluate(() => document.querySelector('.person .sprite').style.backgroundPositionX);
  const seen = new Set(); for (let i = 0; i < 12; i++) { seen.add(await pos()); await page.waitForTimeout(150); } if (seen.size < 3) fail(at(`idle animation does not advance (${[...seen]})`));
  if ((await page.locator('.person .av.ringed .ring').count()) !== 1) fail(at('profile ring shown once'));
  await page.evaluate(() => localStorage.setItem('myman.anim', '0')); await page.reload(); await page.waitForSelector('.person');
  if ((await page.locator('.person .sprite').count()) !== 0) fail(at('motion switch off = still avatars'));
  await page.evaluate(() => localStorage.removeItem('myman.anim')); await page.reload(); await page.waitForSelector('.person .sprite');
  // navigation: bottom bar with People / Widgets / Settings, one current screen, Settings is a grouped list
  const go = async (r) => { await page.locator(`.nav-item[data-route=${r}]`).click(); await page.waitForSelector(`#screen[data-route=${r}]`); };
  const row = async (name) => { await go('settings'); await page.locator('#screen .row-btn', { has: page.locator('.row-title', { hasText: new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }) }).click(); };
  const home = async () => { await page.goto('http://localhost:8099/#/people'); await page.reload(); await page.waitForSelector('.person'); };
  await go('settings'); if ((await page.locator('.nav-item[aria-current=page]').getAttribute('data-route')) !== 'settings') fail(at('bottom bar marks the current screen'));
  await axe('settings screen'); await noScroll('settings screen'); await spoken('settings screen'); await shot('7-settings');
  if ((await page.locator('.set-group').count()) < 4) fail(at('settings is grouped into sections'));
  await go('people');
  await row(L.gallery); await page.waitForSelector('.gallery .sprite');
  await axe('gallery'); await noScroll('gallery'); await shot('3b-gallery'); await page.locator('.gallery .row .btn').nth(0).click(); await page.getByRole('button', { name: L.close }).last().click();
  // app look: mode + accent apply at once and survive a reload
  await row(L.lookTitle); await page.getByRole('radio', { name: L.modeDark }).click(); await page.getByRole('radio', { name: L.accentViolet }).click();
  if ((await page.evaluate(() => document.documentElement.dataset.theme + '/' + document.documentElement.dataset.accent)) !== 'dark/violet') fail(at('look applies at once'));
  await axe('look dark violet'); await home();
  if ((await page.evaluate(() => document.documentElement.dataset.theme + '/' + document.documentElement.dataset.accent)) !== 'dark/violet') fail(at('look survives reload'));
  await row(L.lookTitle); await page.getByRole('radio', { name: L.modeAuto }).click(); await page.getByRole('radio', { name: L.accentCoral }).click();
  if ((await page.evaluate(() => document.documentElement.dataset.accent)) !== 'coral') fail(at('look reset'));
  // text size scales everything without sideways scrolling; sound switch; season theme; TalkBack names
  await spoken('look'); await page.getByRole('radio', { name: L.textXl }).click();
  if ((await page.evaluate(() => document.documentElement.dataset.text)) !== 'xlarge') fail(at('text size applies at once'));
  if ((await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize))) < 21) fail(at('text size really grows'));
  await axe('look xlarge'); await noScroll('look xlarge'); await shot('7b-look-xlarge');
  await page.getByRole('radio', { name: L.textNormal }).click();
  const snd = page.getByLabel(L.soundLabel); await snd.uncheck(); if ((await page.evaluate(() => localStorage.getItem('myman.sound'))) !== '0') fail(at('sound switch off is stored')); await snd.check();
  await page.getByLabel(L.seasonLabel).selectOption('winter'); await page.waitForSelector('h1');
  if ((await page.evaluate(() => document.documentElement.dataset.season)) !== 'winter' || (await page.locator('h1 .season[aria-hidden=true]').count()) !== 1) fail(at('season theme shows an emoji marked aria-hidden'));
  await home(); await axe('home with season'); await spoken('home'); await shot('7c-home-winter');
  await row(L.lookTitle); await page.getByLabel(L.seasonLabel).selectOption('off'); await page.waitForSelector('h1');
  if ((await page.evaluate(() => document.documentElement.dataset.season)) !== undefined) fail(at('season off removes the theme'));
  await row(L.emergencyWho); await page.locator('dialog select').selectOption({ index: 1 });
  if (!(await page.evaluate(() => JSON.parse(localStorage.getItem('myman.state.v1')).settings.emergency))) fail(at('emergency contact is stored'));
  await page.getByRole('button', { name: L.close }).last().click(); await go('people');
  // quick dial: long-press (contextmenu) on the action button lists every way to reach the person
  await page.locator('.person .act').first().dispatchEvent('contextmenu');
  if ((await page.locator('dialog[open] .choice.big').count()) < 2) fail(at('quick dial lists the ways to reach the person')); await axe('quick dial'); await spoken('quick dial'); await shot('7e-quickdial');
  await page.getByRole('button', { name: L.close }).last().click();
  // family and sharing: design code round trip + setup code (the share sheet is stubbed to capture the text)
  await page.evaluate(() => { const k = 'myman.state.v1'; const st = JSON.parse(localStorage.getItem(k)); st.designs = [{ id: 'd-x', name: 'Test design', theme: 'sunset', size: 'large', pinned: '', title: 'Hi', mode: 'tabs', color: '#336699' }]; localStorage.setItem(k, JSON.stringify(st)); navigator.share = async (d) => { window.__shared = d.text; }; });
  await home(); await page.evaluate(() => { navigator.share = async (d) => { window.__shared = d.text; }; });
  await row(L.familyRow); await spoken('family'); await axe('family'); await noScroll('family'); await shot('7d-family');
  await page.locator('dialog[open] section').nth(1).getByRole('button').first().click(); await page.waitForTimeout(200);
  const shared = await page.evaluate(() => window.__shared); if (!/MYMAN-DESIGN:[A-Za-z0-9_-]+/.test(shared ?? '')) fail(at('design share text has a code: ' + shared));
  await page.locator('section.fam textarea').first().fill(shared); await page.locator('dialog[open] section').nth(1).getByRole('button').last().click();
  if ((await page.evaluate(() => JSON.parse(localStorage.getItem('myman.state.v1')).designs.length)) !== 2) fail(at('imported design added'));
  await page.locator('section.fam textarea').first().fill('garbage'); await page.locator('dialog[open] section').nth(1).getByRole('button').last().click();
  if (!(await page.locator('dialog[open] .status.err').count())) fail(at('bad design text shows an error'));
  await page.locator('dialog[open] section').nth(2).locator('input[type=password]').fill('secret1'); await page.locator('dialog[open] section').nth(2).getByRole('button').last().click(); await page.waitForTimeout(1500);
  if (!/MYMAN1:/.test((await page.evaluate(() => window.__shared)) ?? '')) fail(at('setup share text has an encrypted code'));
  await page.getByRole('button', { name: L.close }).last().click();
  // country code setting persists (Settings -> Language and region)
  await row(L.languageRow); const reg = page.locator('dialog input[inputmode=numeric]'); if ((await reg.inputValue()) !== '972') fail(at('default country code is 972'));
  for (let i = 0; i < 5 && (await page.evaluate(() => JSON.parse(localStorage.getItem('myman.state.v1') ?? '{}').settings?.region)) !== '44'; i++) { await reg.fill('+44'); await reg.dispatchEvent('change'); await page.waitForTimeout(150); }
  await home(); await row(L.languageRow);
  { const v = await page.locator('dialog input[inputmode=numeric]').inputValue(); if (v !== '44') fail(at(`country code saved and sanitised (got ${v})`)); }
  await page.getByRole('button', { name: L.close }).last().click(); await go('people');
  // widgets screen (browser demo): every kind has a preview at its real size; the look follows the choices; a design can be saved and applied
  await go('widgets'); await page.waitForSelector('.wizard .pv-stage .wprev2');
  if ((await page.locator('.wizard .kind').count()) !== 7) fail(at('seven widget kinds to choose from'));
  const cells = async () => page.locator('.pv-stage .wprev2').evaluate((e) => [e.style.getPropertyValue('--cols'), e.style.getPropertyValue('--rows')].join('x'));
  if ((await cells()) !== '4x3') fail(at('large widget previews at 4x3 cells'));
  await page.locator('.wizard .kind').nth(3).click(); if ((await cells()) !== '2x2') fail(at('one-person widget previews at 2x2 cells'));
  if (!(await page.locator('.pv-look').textContent()).includes(L.noLook)) fail(at('kinds without a look say so'));
  await page.locator('.wizard .kind').nth(0).click();
  await page.locator('.wizard .swatch-theme').nth(3).click(); await page.locator('.wizard .pv-look input[maxlength="20"]').fill('My widget');
  if (!(await page.locator('.pv-stage .wp-title').textContent()).includes('My widget')) fail(at('wizard preview shows the title'));
  if (!(await page.locator('.pv-stage .wprev2').evaluate((e) => e.style.background)).includes('gradient')) fail(at('wizard preview follows the theme'));
  await page.locator('.wizard .pv-look input[type=color]').fill('#ff0000');
  if ((await page.locator('.pv-stage .wprev2').evaluate((e) => getComputedStyle(e).backgroundColor)) !== 'rgb(255, 0, 0)') fail(at('own colour drives the preview background'));
  if ((await page.locator('.pv-stage .wprev2').evaluate((e) => e.style.getPropertyValue('--ink'))) !== '#FFFFFF') fail(at('text is light on a dark own colour'));
  await page.locator('.wizard .pv-look input[type=color]').fill('#ffffcc'); if ((await page.locator('.pv-stage .wprev2').evaluate((e) => e.style.getPropertyValue('--ink'))) !== '#1B1F3B') fail(at('text is dark on a light own colour'));
  await page.locator('.wizard .swatch-theme').nth(3).click(); if ((await page.locator('.pv-stage .wprev2').evaluate((e) => e.style.background)).includes('rgb(255, 255, 204)')) fail(at('choosing a built-in look clears the own colour'));
  await page.locator('.wizard .btn.big').click(); if (!(await page.locator('.wizard .status').textContent()).trim()) fail(at('adding in a browser explains it needs the phone'));
  if ((await page.locator('.wizard details.help').count()) !== 1) fail(at('manual steps are always available'));
  await page.locator('.wizard details.help summary').click(); if ((await page.locator('.wizard details.help li').count()) !== 4) fail(at('four manual steps'));
  await axe('widgets screen'); await noScroll('widgets screen'); await spoken('widgets screen'); await shot('3c-widgets');
  await page.locator('details.wmine summary').first().click(); if ((await page.locator('.wcard .pic-row').count()) !== 0) fail(at('picture option is Android only'));
  await page.locator('.wcard .swatch-theme').nth(2).click(); await page.locator('.wcard input[maxlength="30"]').fill('Mine'); await page.getByRole('button', { name: L.wSaveDesign }).click(); await page.waitForSelector('.widgets-screen h3:has-text("' + L.wDesigns + '")');
  await go('people');

  // burger: change default action, then move to another group
  await page.locator('.person').first().getByRole('button', { name: new RegExp(L.menu) }).click();
  await axe('burger menu'); await noScroll('burger'); await shot('4-menu');
  if ((await page.locator('dialog .quick').count()) < 2) fail(at('person menu has big "reach now" buttons'));
  const open = (txt) => page.locator('dialog summary').filter({ hasText: txt }).click();
  await open(L.timedTitle); await page.locator('dialog select').nth(0).selectOption({ index: 2 }); await page.locator('dialog select').nth(1).selectOption({ index: 2 });   // different action in the morning / evening
  await open(L.defaultAction); await page.locator('dialog [role=radio]').nth(2).click();
  if ((await page.locator('.person .act').first().textContent()) === (lang === 'he' ? 'שיחה' : 'Call')) fail(at('default action not changed'));
  await page.locator('.person').first().getByRole('button', { name: new RegExp(L.menu) }).click(); await open(L.timedTitle);
  if ((await page.locator('dialog select').nth(0).inputValue()) === '' || (await page.locator('dialog select').nth(1).inputValue()) === '') fail(at('morning/evening actions are kept'));
  await page.locator('dialog select').nth(0).selectOption(''); await page.locator('dialog select').nth(1).selectOption('');
  await open(L.moveTo); await page.locator('dialog details.acc').filter({ hasText: L.moveTo }).locator('.choices button').first().click();   // move to first other group
  if ((await names()).length !== 2) fail(at('person moved away from the group'));
  await tab(L.friends).click(); if ((await names()).length !== 1) fail(at('person arrived in friends'));
  await tab(L.family).click();

  // keyboard reorder (Dana above Avi -> swap)
  const before = await names(); await page.locator('.person .handle').nth(1).focus(); await page.keyboard.press('ArrowUp');
  const after = await names(); if (after[0] !== before[1] || after[1] !== before[0]) fail(at(`keyboard reorder ${before} -> ${after}`));

  // drag a person onto the Work tab
  await tab(L.work).scrollIntoViewIfNeeded(); const h0 = await page.locator('.person .handle').first().boundingBox(); const w = await tab(L.work).boundingBox();
  await page.mouse.move(h0.x + h0.width / 2, h0.y + h0.height / 2); await page.mouse.down(); await page.mouse.move(w.x + w.width / 2, w.y + w.height / 2, { steps: 8 }); await page.mouse.up();
  await tab(L.work).click(); if ((await names()).length !== 1) fail(at('drag onto tab moved the person'));

  // group manager: add + rename + axe, delete keeps people
  await page.getByRole('button', { name: L.groups, exact: true }).click(); await axe('group manager'); await noScroll('group manager'); await shot('5-groups');
  await page.getByRole('button', { name: L.newGroup }).click(); if ((await page.locator('dialog .grp-row').count()) !== 4) fail(at('group added'));
  await page.locator('dialog .grp-row').last().getByRole('button', { name: new RegExp(L.del) }).click(); if ((await page.locator('dialog .grp-row').count()) !== 3) fail(at('group deleted'));
  await page.getByRole('button', { name: L.close }).click();

  // backup + restore (encrypted text) after wiping the data
  await row(L.backupRow); await axe('backup'); await noScroll('backup'); await shot('7f-backup');
  await page.locator('dialog input[type=password]').first().fill('secret1'); await page.locator('dialog .btn.primary').first().click();
  await page.waitForFunction(() => !document.querySelector('dialog textarea[readonly]').hidden); const backup = await page.locator('dialog textarea[readonly]').inputValue();
  if (!backup.startsWith('MYMAN1:') || backup.includes('Avi')) fail(at('backup text is encrypted'));
  await page.getByRole('button', { name: L.close }).last().click();
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('myman.welcome', '1'); }); await page.reload(); await page.waitForSelector('h1'); if ((await page.locator('.person').count()) !== 0) fail(at('wiped'));
  await row(L.backupRow);
  await page.locator('dialog textarea:not([readonly])').fill(backup); await page.locator('dialog input[type=password]').nth(1).fill('wrong-pw'); await page.locator('dialog .btn.primary').nth(1).click();
  await page.waitForFunction(() => document.querySelector('dialog .status.err')); await page.locator('dialog input[type=password]').nth(1).fill('secret1'); await page.locator('dialog .btn.primary').nth(1).click();
  await page.waitForFunction(() => document.querySelector('dialog .status') && !document.querySelector('dialog .status.err') && document.querySelector('dialog .status').textContent.length > 3);
  await page.getByRole('button', { name: L.close }).last().click(); await go('people'); await tab(L.work).click(); if ((await names()).length !== 1) fail(at('restored from backup'));

  // persistence + corrupt storage
  await page.reload(); await page.waitForSelector('.tab'); await tab(L.work).click(); if ((await names()).length !== 1) fail(at('persisted after reload'));
  await page.evaluate(() => localStorage.setItem('myman.state.v1', '{"groups":"x","people":[1,2,{"name":"<img src=x onerror=alert(1)>"}]}'));
  await page.reload(); await page.waitForSelector('h1'); if ((await page.locator('.empty').count()) !== 1 || (await page.locator('.person').count()) !== 0) fail(at('corrupt storage recovered to the empty screen'));
  await shot('6-recovered');
  if (errs.length) fail(at(`console errors ${errs}`));
  await ctx.close();
}

// ---- 0.20 screens: global search, People views (sections / columns / sort / compact), drag between groups, collapse that persists ----
for (const [lang, locale] of [['he', 'he'], ['en', 'en-US']]) {
  const c = await browser.newContext({ locale, viewport: { width: 360, height: 740 } }); await c.addInitScript((l) => { localStorage.setItem('myman.welcome', '1'); if (l === 'en') localStorage.setItem('myman.lang', 'en'); }, lang); const pg = await c.newPage(); const errs = []; pg.on('console', (m) => m.type() === 'error' && errs.push(m.text())); pg.on('pageerror', (e) => errs.push(String(e)));
  const at = (m) => `views/${lang}: ${m}`; const ax = async (w) => { await pg.evaluate(AXE); const r = await pg.evaluate(() => axe.run()); if (r.violations.length) fail(at(`axe at ${w}: ${r.violations.map((v) => v.id + ' ' + v.nodes[0].target)}`)); };
  await pg.goto('http://localhost:8099/'); await pg.waitForSelector('h1');
  await pg.evaluate(async () => { const m = await import('./js/model.js'); const st = m.emptyState({ family: 'Family', friends: 'Friends', work: 'Work' }); const mk = (i, n, g) => ({ id: 'p' + i, name: n, phones: ['05000000' + i + i], emails: [], group: st.groups[g].id, action: 'call', avatar: 'cat' }); st.people = [mk(1, 'Dana', 0), mk(2, 'Avi', 0), mk(3, 'Zoe', 0), mk(4, 'Eli', 1), mk(5, 'Noa', 1), mk(6, 'Tom', 2)]; localStorage.setItem('myman.state.v1', JSON.stringify(st)); });
  await pg.goto('http://localhost:8099/#/people'); await pg.reload(); await pg.waitForSelector('.person');
  const bar = pg.locator('.toolbar'); const chooseView = async (re) => { await bar.locator('.tool').first().click(); await pg.locator('dialog[open] .row-btn').filter({ hasText: re }).first().click(); };
  // sections: every group visible at once, collapse is remembered after a reload
  await chooseView(lang === 'he' ? /כל הקבוצות/ : /All groups/); await pg.waitForSelector('.sec');
  if ((await pg.locator('.sec').count()) !== 3 || (await pg.locator('.person').count()) !== 6) fail(at('sections view shows all groups and all people'));
  await ax('sections'); await pg.locator('.sec-head').first().click(); if ((await pg.locator('.person').count()) !== 3) fail(at('collapsing a section hides its people'));
  await pg.reload(); await pg.waitForSelector('.sec'); if ((await pg.locator('.person').count()) !== 3) fail(at('collapse survives a reload'));
  // sort A-Z changes order, never the data
  await bar.locator('.tool').nth(1).click(); await pg.locator('dialog[open] .row-btn').nth(1).click(); const nm = await pg.locator('.person .pname').allTextContents(); if (nm.join() !== [...nm].sort((a, b) => a.localeCompare(b)).join() && nm[0] !== 'Eli') fail(at('sort A-Z orders each group: ' + nm));
  if (!(await pg.evaluate(() => JSON.parse(localStorage.getItem('myman.ui') || '{}').sort === 'az'))) fail(at('sort is stored per device'));
  // columns: two groups side by side, drag a person from one to the other
  await chooseView(lang === 'he' ? /טורים/ : /Columns/); await pg.waitForSelector('.cols'); await ax('columns'); await shotsOf(pg, `views-${lang}-columns`);
  await bar.locator('.tool').nth(1).click(); await pg.locator('dialog[open] .row-btn').first().click();   // manual order again (drag needs it only for order; group change works anyway)
  const cols = pg.locator('.col'); if ((await cols.count()) < 2) fail(at('columns view shows at least two groups'));
  const src = cols.nth(0).locator('.person .handle').first(); const dst = await cols.nth(1).boundingBox(); const sb = await src.boundingBox(); const before0 = await cols.nth(0).locator('.person').count(); const before1 = await cols.nth(1).locator('.person').count();
  await pg.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2); await pg.mouse.down(); await pg.mouse.move(dst.x + dst.width / 2, dst.y + 60, { steps: 10 }); await pg.mouse.up();
  if ((await pg.locator('.col').nth(0).locator('.person').count()) !== before0 - 1 || (await pg.locator('.col').nth(1).locator('.person').count()) !== before1 + 1) fail(at('dragging a person to the other column moves them between groups'));
  // compact density keeps targets >= 44 px
  await bar.locator('.tool').nth(2).click(); if (!(await pg.locator('.dens-compact').count())) fail(at('compact density applies'));
  for (const b of await pg.locator('.person .act, .person .more').all()) { const bb = await b.boundingBox(); if (bb && (bb.height < 43.5 || bb.width < 43.5)) fail(at(`compact targets stay >= 44 px (${bb.width}x${bb.height})`)); }
  await noScrollOn(pg, at, 'columns compact');
  // global search: people, groups and settings, in the current language; opens the right thing
  await pg.locator('.appbar-btn').first().click(); const box = pg.locator('dialog[open] input[type=search]'); await box.waitFor(); await ax('search (empty)');
  await box.fill('dan'); if ((await pg.locator('dialog[open] .search-sec').filter({ hasText: 'Dana' }).count()) !== 1) fail(at('search finds a person by name'));
  await box.fill(lang === 'he' ? 'גיבוי' : 'backup'); await ax('search results'); await pg.locator('dialog[open] .search-sec .row-btn').first().click(); await pg.locator('dialog[open] input[type=password]').first().waitFor().catch(() => fail(at('search result opens the backup screen')));
  for (let i = 0; i < 4 && (await pg.locator('dialog[open]').count()); i++) { await pg.keyboard.press('Escape'); await pg.waitForTimeout(150); }
  await pg.locator('.appbar-btn').first().click(); await pg.locator('dialog[open] input[type=search]').fill(lang === 'he' ? 'widget' : 'וידג'); if ((await pg.locator('dialog[open] .search-sec').count()) < 1) fail(at('search finds settings by the other language too'));
  await pg.locator('dialog[open] input[type=search]').fill('zzzqqq'); if ((await pg.locator('dialog[open] [role=status]').count()) !== 1) fail(at('no results say so')); for (let i = 0; i < 4 && (await pg.locator('dialog[open]').count()); i++) { await pg.keyboard.press('Escape'); await pg.waitForTimeout(150); }
  // back button hook: closes the top sheet first, then leaves the screen, then lets the phone decide
  await pg.locator('.appbar-btn').first().click(); if ((await pg.evaluate(() => window.__myManBack())) !== true || (await pg.locator('dialog[open]').count()) !== 0) fail(at('back closes the open sheet'));
  await pg.locator('.nav-item[data-route=settings]').click(); if ((await pg.evaluate(() => window.__myManBack())) !== true || (await pg.locator('#screen[data-route=people]').count()) !== 1) fail(at('back from another screen goes to People'));
  if ((await pg.evaluate(() => window.__myManBack())) !== false) fail(at('back on People is left to the phone'));
  if (errs.length) fail(at(`console errors ${errs}`)); await c.close();
}
// ---- Android bridge flow with a mocked window.MyManNative (contacts permission, photo, action link, persistence in the "encrypted" store) ----
{
  const ctx = await browser.newContext({ locale: 'he', colorScheme: 'light', viewport: { width: 320, height: 640 } });
  await ctx.addInitScript(() => {
    localStorage.setItem('myman.welcome', '1');
    const PX = 'data:image/gif;base64,R0lGODlhAQABAIAAAP8AAAAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==';
    let granted = sessionStorage.getItem('mock.granted') === '1';
    window.__opened = JSON.parse(sessionStorage.getItem('mock.opened') || '[]');
    window.MyManNative = {
      loadState: () => sessionStorage.getItem('mock.state') || '', saveState: (j) => { sessionStorage.setItem('mock.state', j); return true; },
      indicatorSettings: () => sessionStorage.getItem('mock.ind') || JSON.stringify({ enabled: false, calls: true, sms: true, wa: true, number: true, sparkle: true }),
      setIndicatorSettings: (j) => { sessionStorage.setItem('mock.ind', j); return true; },
      indicators: () => { const st = JSON.parse(sessionStorage.getItem('mock.state') || '{"people":[]}'); return JSON.stringify(st.people[0] ? { [st.people[0].id]: { calls: 2, sms: 1, wa: 3 } } : {}); },
      clearIndicators: () => {}, requestCallLog: () => { window.__callLogAsked = true; }, openNotificationAccess: () => { window.__notifOpened = true; },
      pairedDevices: () => JSON.stringify({ granted: !!(window.__perm || {}).bluetooth, devices: (window.__perm || {}).bluetooth ? [{ a: 'AA:BB:CC:DD:EE:FF', n: 'Mazda BT' }, { a: '11:22:33:44:55:66', n: 'Headphones' }] : [] }),
      requestPermission: (n) => { window.__asked = [...(window.__asked || []), n]; window.__perm = { ...(window.__perm || {}), [n]: true }; return true; }, openAppSettings: () => { window.__phoneSettings = [...(window.__phoneSettings || []), 'app']; return true; }, openBatterySettings: () => { window.__phoneSettings = [...(window.__phoneSettings || []), 'battery']; return true; }, openNotificationSettings: () => true, openInstallSettings: () => true,
      lockStatus: () => JSON.stringify({ available: true, enabled: !!window.__lockOn }), setLock: (on) => { window.__lockOn = on; window.__lockCalls = (window.__lockCalls || 0) + 1; return true; },
      saveBackupFile: (t) => { window.__backupSaved = t; setTimeout(() => window.__myManEvent('backupSaved', true), 20); return true; },
      pickBackupFile: () => { setTimeout(() => window.__myManEvent('backupFile', 'MYMAN1:abc='), 20); return true; },
      permissions: () => JSON.stringify({ messages: !window.__lite, location: false, contacts: true, callLog: false, notifications: false, install: false, bluetooth: !!(window.__perm || {}).bluetooth, postNotifications: !!(window.__perm || {}).notifications, battery: false, carWatch: false }),
      pendingWidget: () => -1, canPinWidget: () => !window.__cantpin, pinWidget: (k, c) => { window.__pinned = [k, c]; return 'requested'; }, widgetCount: () => window.__wcount ?? 3, launchRoute: () => '',
      widgets: () => JSON.stringify([{ id: 41, theme: 'dark', size: 'compact', pinned: '', title: '', mode: 'tabs', color: '', picture: !!window.__pic }, { id: 42, theme: 'auto', size: 'comfortable', pinned: '', title: 'Fam', mode: 'folders' }, { id: 43, theme: 'auto', size: 'comfortable', pinned: '', title: '', mode: 'tabs', color: '#2F6FED', picture: false }]),
      pickWidgetPicture: (id) => { window.__picAsked = id; return true; }, removeWidgetPicture: (id) => { window.__pic = false; return true; },
      saveWidget: (id, cfg) => { (window.__saved = window.__saved || []).push([id, cfg]); return true; },
      appVersion: () => '0.7.0', autoCheck: () => true, setAutoCheck: () => {}, installUpdate: () => { window.__installed = true; },
      checkUpdate: () => setTimeout(() => window.__myManEvent('update', { state: 'available', version: '0.8.0' }), 20),
      openDriving: () => { window.__driving = (window.__driving || 0) + 1; },
      openUri: (u) => { window.__opened.push(u); sessionStorage.setItem('mock.opened', JSON.stringify(window.__opened)); return true; },
      hasContacts: () => granted, requestContacts: () => { granted = true; sessionStorage.setItem('mock.granted', '1'); setTimeout(() => window.__myManEvent('contacts', true), 20); },
      searchContacts: (q) => JSON.stringify([{ key: 'k1', name: 'Dana Mock', phones: ['0541112222'], emails: [] }, { key: 'k2', name: 'Eli Mock', phones: [], emails: ['e@x.io'] }].filter((c) => c.name.toLowerCase().includes(q.toLowerCase()))),
      contactPhoto: (k) => (k === 'k1' ? PX : ''),
      hasMessageCounts: () => !window.__lite,
      lastContacts: () => { const st = JSON.parse(sessionStorage.getItem('mock.state') || '{"people":[]}'); return JSON.stringify(st.people[0] ? { [st.people[0].id]: Date.now() - 20 * 86400000 } : {}); },
    };
  });
  const page = await ctx.newPage(); const errs = []; page.on('console', (m) => m.type() === 'error' && errs.push(m.text())); page.on('pageerror', (e) => errs.push(String(e)));
  const axe = async (where) => { await page.evaluate(AXE); const r = await page.evaluate(() => axe.run()); if (r.violations.length) fail(`native: axe at ${where}: ${r.violations.map((v) => v.id + ' ' + v.nodes.map((n) => n.target + ' ' + (n.any[0]?.message ?? '')).join('; '))}`); };
  const go = async (r) => { await page.locator(`.nav-item[data-route=${r}]`).click(); await page.waitForSelector(`#screen[data-route=${r}]`); };
  const nrow = async (name) => { await go('settings'); await page.locator('#screen .row-btn', { has: page.locator('.row-title', { hasText: new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }) }).click(); };
  const open = (txt) => page.locator('dialog summary').filter({ hasText: txt }).click();
  await page.goto('http://localhost:8099/'); await page.getByRole('button', { name: 'מאנשי הקשר' }).click();
  await axe('contacts permission'); await page.getByRole('button', { name: 'אישור גישה' }).click();
  await page.locator('dialog input[type=search]').waitFor(); await axe('contacts search');
  if ((await page.locator('dialog .results .choice').count()) !== 2) fail('native: 2 contacts listed');
  await page.locator('dialog input[type=search]').fill('dana'); if ((await page.locator('dialog .results .choice').count()) !== 1) fail('native: search filters');
  await page.locator('dialog .results .choice').click(); await page.getByRole('button', { name: 'סגירה' }).click();
  await page.waitForSelector('.person');
  if (!(await page.locator('.person img.photo').count())) { await page.waitForSelector('.person img.photo', { timeout: 3000 }).catch(() => fail('native: contact photo shown')); }
  await page.locator('.act').click();
  if (!(await page.evaluate(() => window.__opened)).includes('tel:0541112222')) fail('native: default action opened tel: link');
  await page.reload(); await page.waitForSelector('.person'); if ((await page.locator('.person .pname').textContent()) !== 'Dana Mock') fail('native: state persisted through the bridge');
  if (await page.evaluate(() => localStorage.getItem('myman.state.v1'))) fail('native: state must NOT be in localStorage');
  // updates: check from settings -> banner -> install
  await nrow('עדכונים'); await axe('updates'); await page.getByRole('button', { name: 'בדיקת עדכון' }).click();
  await page.getByText('גרסה 0.8.0 זמינה').waitFor(); await page.getByRole('button', { name: 'סגירה' }).last().click();
  await nrow('גיבוי והעברה למכשיר חדש');
  // backup to a file / Drive: save the encrypted text, load a file into the restore box
  await page.locator('dialog input[type=password]').first().fill('secret1'); await page.getByRole('button', { name: 'יצירת גיבוי' }).click(); await page.getByRole('button', { name: 'שמירה בקובץ או בדרייב' }).click();
  await page.getByText('הקובץ נשמר').waitFor(); if (!/^MYMAN1:/.test((await page.evaluate(() => window.__backupSaved)) ?? '')) fail('native: backup file gets the encrypted text');
  await page.getByRole('button', { name: 'פתיחה מקובץ או מדרייב' }).click(); await page.getByText('הקובץ נטען').waitFor();
  if ((await page.getByLabel('הדביקו כאן את טקסט הגיבוי').inputValue()) !== 'MYMAN1:abc=') fail('native: picked file text lands in the restore box');
  await page.getByRole('button', { name: 'סגירה' }).last().click(); await go('people');
  await page.getByText('גרסה חדשה של MyMan זמינה').waitFor(); await axe('update banner'); await page.locator('.banner .btn').click();
  if (!(await page.evaluate(() => window.__installed))) fail('native: update banner calls installUpdate');
  // widgets screen with real widgets: cards for each, edit + save goes to the bridge, adding asks the launcher, feedback + manual help
  await go('widgets'); await page.waitForSelector('details.wmine'); for (const sm of await page.locator('details.wmine summary').all()) await sm.click();
  if ((await page.locator('.wcard').count()) !== 3) fail('native: widgets screen lists all widgets');
  if (!(await page.locator('.wcard').nth(2).locator('.own-color input[type=checkbox]').isChecked())) fail('native: saved own colour is shown');
  await page.locator('.wcard').nth(1).locator('.swatch-theme').nth(4).click(); await page.locator('.wcard').nth(1).getByRole('button', { name: 'שמירה בווידג׳ט' }).click();
  const saved = await page.evaluate(() => window.__saved); if (!saved || saved[0][0] !== 42 || JSON.parse(saved[0][1]).theme !== 'ocean' || JSON.parse(saved[0][1]).title !== 'Fam') fail('native: saveWidget gets id + validated config ' + JSON.stringify(saved));
  await page.locator('.wcard').nth(0).getByRole('button', { name: 'בחירת תמונה' }).click(); if ((await page.evaluate(() => window.__picAsked)) !== 41) fail('native: choose picture asks the phone for widget 41');
  await page.evaluate(() => { window.__pic = true; window.__myManEvent('widgets', true); }); await page.locator('details.wmine summary').first().click(); await page.locator('.wcard').nth(0).getByRole('button', { name: 'הסרת התמונה' }).click(); if (await page.evaluate(() => window.__pic)) fail('native: remove picture');
  await page.locator('details.wmine').nth(2).locator('summary').click().catch(() => {}); await page.locator('.wcard').nth(2).locator('.own-color input[type=color]').fill('#007700'); await page.locator('.wcard').nth(2).getByRole('button', { name: 'שמירה בווידג׳ט' }).click();
  const savedColor = await page.evaluate(() => window.__saved.at(-1)); if (savedColor[0] !== 43 || JSON.parse(savedColor[1]).color !== '#007700') fail('native: own colour is sent to the widget ' + JSON.stringify(savedColor));
  await axe('widgets screen native'); await page.locator('.wizard .kind').nth(2).click(); await page.locator('.wizard .swatch-theme').nth(2).click(); await page.locator('.wizard .btn.big').click();
  { const pinned = await page.evaluate(() => window.__pinned); if (!pinned || pinned[0] !== 'small' || JSON.parse(pinned[1]).theme !== 'dark') fail('native: adding a widget asks the launcher with the chosen kind and look ' + JSON.stringify(pinned)); }
  if (!(await page.locator('.wizard .status').textContent()).includes('אשרו')) fail('native: after asking the launcher the page says what to do');
  await page.evaluate(() => { window.__wcount = 4; window.__myManEvent('widgetPinned', true); }); await page.waitForFunction(() => document.querySelector('.wizard .status').textContent.includes('✓'));
  await page.evaluate(() => { window.__cantpin = true; }); await go('people'); await go('widgets'); await page.locator('.wizard .btn.big').click();
  if ((await page.locator('.wizard details.help[open] li').count()) !== 4) fail('native: a launcher that cannot be asked shows the four manual steps');
  await page.evaluate(() => { window.__cantpin = false; });
  await go('people');
  // indicators: off by default, then on -> number badge + sparkle + per-kind line; hide for one person; permissions screen
  if ((await page.locator('.ind-line').count()) !== 0 || (await page.locator('.av .badge').count()) !== 0) fail('native: indicators are off by default');
  await nrow('חיווי שיחות והודעות');
  await axe('indicators settings (off)'); await page.getByLabel('להציג חיווי על שיחות והודעות').check();
  await page.getByRole('button', { name: 'לאפשר' }).click(); if (!(await page.evaluate(() => window.__callLogAsked))) fail('native: call-log permission button asks the phone');
  await page.getByRole('button', { name: 'לפתוח הגדרות' }).click(); if (!(await page.evaluate(() => window.__notifOpened))) fail('native: notification access opens system settings');
  await axe('indicators settings (on)'); if (SHOTS) await page.screenshot({ path: `${SHOTS}/native-8-indicators.png` });
  await page.getByRole('button', { name: 'סגירה' }).last().click(); await go('people');
  await page.waitForSelector('.person .ind-line'); const ind = await page.locator('.person .ind-line').first().textContent();
  if (!/2/.test(ind) || !/1/.test(ind) || !/3/.test(ind)) fail('native: per-kind counts shown: ' + ind);
  if ((await page.locator('.person .av .badge').first().textContent()) !== '6') fail('native: badge shows the total');
  const mood = await page.evaluate(async () => { const st = JSON.parse(sessionStorage.getItem('mock.state')); const m = await import('./js/ui/avatar.js'); const id = st.people[0].id; const a = m.personAvatar({ id, avatar: 'barista-cat', ring: '', contactKey: '', phones: [] }); const q = m.personAvatar({ id, avatar: 'barista-cat', quiet: true, contactKey: '', phones: [] }); return [a.dataset.mood, a.querySelector('img.avatar').getAttribute('src'), q.dataset.mood ?? '']; });
  if (mood[0] !== 'oh' || !mood[1].endsWith('expr/barista-cat-oh.webp') || mood[2] !== '') fail('native: a waiting message makes the character look surprised: ' + mood);
  if ((await page.locator('.person .sprite.ambient').count()) < 1) fail('native: sparkle effect runs on the avatar');
  await axe('list with indicators'); if (SHOTS) await page.screenshot({ path: `${SHOTS}/native-8b-indicators-list.png` });
  await page.locator('.person').first().getByRole('button', { name: /תפריט/ }).click(); await open('הצגה'); await page.getByRole('switch', { name: 'להציג חיווי לאיש הזה' }).click();
  if ((await page.locator('.person .ind-line').count()) !== 0) fail('native: indicators hidden for this person');
  await nrow('הרשאות'); await axe('permissions');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/native-8b-permissions.png` });
  const permDlg = page.locator('dialog[open]').last(); const brow = permDlg.locator('.perm-row', { hasText: 'בלוטות׳' });
  await brow.getByRole('button', { name: 'לאפשר' }).click(); if (!(await page.evaluate(() => (window.__asked || []).includes('bluetooth')))) fail('native: permissions screen asks for Bluetooth');
  await brow.getByRole('button', { name: 'שינוי בהגדרות' }).click(); await permDlg.getByRole('button', { name: /פתיחת הגדרות האפליקציה/ }).click(); await permDlg.locator('.perm-row', { hasText: 'ריצה ברקע' }).getByRole('button', { name: 'שינוי בהגדרות' }).click();
  if ((await page.evaluate(() => (window.__phoneSettings || []).join())) !== 'app,app,battery') fail('native: every permission has a direct link to the phone settings: ' + await page.evaluate(() => (window.__phoneSettings || []).join()));
  await page.getByRole('button', { name: 'סגירה' }).last().click();
  // cars: add (name, icon, device), see the missing-permission banner, edit, delete
  await nrow('הרכבים שלי'); const carsDlg = page.locator('dialog[open]').last(); await carsDlg.getByRole('button', { name: 'הוספת רכב' }).click(); const form = page.locator('dialog[open]').last();
  await axe('car form'); if (SHOTS) await page.screenshot({ path: `${SHOTS}/native-8e-carform.png` }); await form.getByRole('button', { name: 'שמירה' }).click(); if (!(await form.getByRole('alert').textContent()).includes('כתבו שם')) fail('native: car needs a name');
  await form.locator('input[type=text]').fill('Mazda'); await form.getByRole('radio', { name: '🚙' }).click(); await form.locator('select').selectOption({ label: 'Mazda BT' }); await form.getByRole('button', { name: 'שמירה' }).click();
  const carsSaved = await page.evaluate(() => JSON.parse(sessionStorage.getItem('mock.state')).cars); if (carsSaved.length !== 1 || carsSaved[0].name !== 'Mazda' || carsSaved[0].icon !== '🚙' || carsSaved[0].device.a !== 'AA:BB:CC:DD:EE:FF' || carsSaved[0].notify !== true) fail('native: car saved with device: ' + JSON.stringify(carsSaved));
  await axe('cars list'); if (SHOTS) await page.screenshot({ path: `${SHOTS}/native-8d-cars.png` }); await carsDlg.getByRole('button', { name: /Mazda/ }).click(); const form2 = page.locator('dialog[open]').last(); await form2.locator('input[type=text]').fill('Mazda 3'); await form2.getByLabel('להציע מצב נהיגה').uncheck(); await form2.getByRole('button', { name: 'שמירה' }).click();
  const edited = await page.evaluate(() => JSON.parse(sessionStorage.getItem('mock.state')).cars); if (edited.length !== 1 || edited[0].name !== 'Mazda 3' || edited[0].notify !== false || edited[0].id !== carsSaved[0].id) fail('native: editing a car keeps its id and saves changes');
  await page.getByRole('button', { name: 'סגירה' }).last().click(); await go('people');
  if (!(await page.getByText('חסרות הרשאות לתכונות שהפעלתם').first().isVisible())) fail('native: banner when a car needs a missing permission');
  await nrow('הרכבים שלי'); await page.locator('dialog[open]').last().getByRole('button', { name: /Mazda 3/ }).click();
  await page.locator('dialog[open]').last().getByRole('button', { name: 'מחיקת הרכב' }).click(); if ((await page.evaluate(() => JSON.parse(sessionStorage.getItem('mock.state')).cars.length)) !== 0) fail('native: delete car');
  await page.getByRole('button', { name: 'סגירה' }).last().click();
  await nrow('הרשאות');
  await page.getByRole('button', { name: 'הפעלה', exact: true }).click(); if (!(await page.evaluate(() => window.__lockOn))) fail('native: app lock turn-on asks the phone'); await page.evaluate(() => window.__myManEvent('permissions', null));
  await page.getByRole('button', { name: 'כיבוי', exact: true }).click(); if (await page.evaluate(() => window.__lockOn)) fail('native: app lock turn-off'); await axe('permissions with lock'); if (SHOTS) await page.screenshot({ path: `${SHOTS}/native-8c-permissions.png` });
  await page.getByRole('button', { name: 'סגירה' }).last().click(); await go('people');
  // driving mode: header button opens the native screen; the burger switch marks the person
  await page.getByRole('button', { name: 'מצב נהיגה' }).click(); if ((await page.evaluate(() => window.__driving)) !== 1) fail('native: driving button calls the bridge');
  await page.locator('.person').getByRole('button', { name: /תפריט/ }).click(); await axe('menu with driving switch'); await open('הצגה'); await page.getByRole('switch', { name: 'הצגה במצב נהיגה' }).click();
  if (JSON.parse(await page.evaluate(() => sessionStorage.getItem('mock.state'))).people[0].drive !== true) fail('native: driving flag saved');
  // "not spoken for X days": off by default, switched on in settings, shows the person who waited longest, "later" hides it for today
  await page.evaluate(() => { const st = JSON.parse(sessionStorage.getItem('mock.state')); st.people[0].quiet = false; sessionStorage.setItem('mock.state', JSON.stringify(st)); window.__myManEvent('resume'); });   // earlier step muted this person
  if ((await page.locator('.quiet-card').count()) !== 0) fail('native: quiet card is off by default');
  await nrow('תזכורת "לא דיברנו"'); await page.locator('dialog select').filter({ has: page.locator('option', { hasText: 'אחרי 14 ימים' }) }).selectOption({ label: 'אחרי 14 ימים' }); await page.keyboard.press('Escape'); await go('people');
  await page.waitForSelector('.quiet-card'); if (!/Dana Mock/.test(await page.locator('.quiet-card').textContent()) || !/20 ימים/.test(await page.locator('.quiet-card').textContent())) fail('native: quiet card names the person and the days');
  await axe('quiet card'); if (SHOTS) await page.screenshot({ path: `${SHOTS}/native-8c-quiet-card.png` });
  await page.locator('.quiet-card').getByRole('button', { name: 'אחר כך' }).click(); if ((await page.locator('.quiet-card').count()) !== 0) fail('native: later hides the quiet card');
  // the standard (downloadable) build has no notification listener: message options and the notification-access row are replaced by a hint
  await page.evaluate(() => { window.__lite = true; }); await nrow('חיווי שיחות והודעות');
  await page.locator('dialog').last().locator('input[type=checkbox]').first().check();
  { const txt = await page.locator('dialog').last().textContent(); const boxes = await page.locator('dialog').last().locator('input[type=checkbox]').count(); if (!txt.includes('הגרסה המלאה') || boxes !== 4) fail('native: standard build shows the "full build" hint and no notification-access row ' + boxes + ' ' + txt.slice(0, 200)); }
  await page.keyboard.press('Escape'); await page.evaluate(() => { window.__lite = false; }); await go('people');
  // the widget changed the default action while the app was in the background -> 'resume' re-reads it
  await page.evaluate(() => { const st = JSON.parse(sessionStorage.getItem('mock.state')); st.people[0].action = 'sms'; sessionStorage.setItem('mock.state', JSON.stringify(st)); window.__myManEvent('resume', true); });
  if (!(await page.locator('.person .act').textContent()).includes('SMS')) fail('native: resume re-reads state changed by the widget');
  if (errs.length) fail(`native: console errors ${errs}`);
  await ctx.close();
}
{ // default language is Hebrew even on an English phone; English only when chosen in Settings
  const c = await browser.newContext({ locale: 'en-US', viewport: { width: 360, height: 640 } }); const pg = await c.newPage(); await pg.goto('http://localhost:8099/'); await pg.waitForSelector('h1');
  if ((await pg.evaluate(() => [document.documentElement.lang, document.documentElement.dir].join())) !== 'he,rtl') fail('default language is Hebrew/RTL on an English-locale phone'); await c.close();
}
{ // "what MyMan keeps": listed in plain words, two taps delete everything
  const c = await browser.newContext({ locale: 'he', viewport: { width: 320, height: 640 } }); await c.addInitScript(() => localStorage.setItem('myman.welcome', '1')); const pg = await c.newPage();
  await pg.goto('http://localhost:8099/'); await pg.waitForSelector('h1');
  await pg.evaluate(async () => { const k = 'myman.state.v1'; const m = await import('./js/model.js'); const st = m.emptyState({ family: 'a', friends: 'b', work: 'c' }); st.people = [{ id: 'p1', name: 'Test', phones: ['0501234567'], emails: [], group: st.groups[0].id, action: 'call', avatar: 'cat' }]; localStorage.setItem(k, JSON.stringify(st)); }); await pg.reload(); await pg.waitForSelector('.person');
  await pg.locator('.nav-item[data-route=settings]').click(); await pg.locator('#screen .row-btn', { hasText: 'מה נשמר אצלי' }).click();
  await pg.evaluate(AXE); const r = await pg.evaluate(() => axe.run()); if (r.violations.length) fail('axe at privacy: ' + r.violations.map((v) => v.id));
  const wipe = pg.locator('dialog[open] .btn.danger'); await wipe.click(); if ((await pg.evaluate(() => JSON.parse(localStorage.getItem('myman.state.v1')).people.length)) !== 1) fail('one tap does not delete');
  await wipe.click(); await pg.waitForTimeout(200); if ((await pg.evaluate(() => JSON.parse(localStorage.getItem('myman.state.v1')).people.length)) !== 0) fail('second tap deletes everything'); await c.close();
}
await browser.close(); server.close();
console.log(bad ? `${bad} e2e problem(s)` : 'e2e ok'); process.exit(bad ? 1 : 0);
