// he + en string maps and t(). Hebrew first; parity enforced by tests/i18n.test.js.
export const STRINGS = {
  he: {
    appName: 'myMan', tagline: 'האנשים הקרובים שלי, במרחק לחיצה', version: 'גרסה',
    people: 'אנשים', add: 'הוספת איש', addGroup: 'קבוצה חדשה', groups: 'קבוצות', name: 'שם', phone: 'טלפון', email: 'אימייל', save: 'שמירה', cancel: 'ביטול',
    remove: 'הסרה', edit: 'עריכה', moveTo: 'העברה לקבוצה', defaultAction: 'פעולת ברירת מחדל', avatar: 'אווטאר', group: 'קבוצה', menu: 'תפריט', drag: 'גרירה לסידור מחדש',
    empty: 'עוד אין כאן אף אחד. הוסיפו את האנשים הקרובים אליכם.', emptyGroup: 'הקבוצה ריקה. גררו לכאן אנשים או הוסיפו חדשים.',
    deleteGroup: 'מחיקת הקבוצה (האנשים יעברו לקבוצה הראשונה)', rename: 'שינוי שם', color: 'צבע',
    fromContacts: 'מאנשי הקשר', contactsHint: 'חפשו איש קשר כדי להוסיף אותו', contactsAllow: 'כדי לבחור אנשים מאנשי הקשר צריך לאשר גישה. הנתונים נשארים במכשיר.', allow: 'אישור גישה', contactsDenied: 'הגישה לא אושרה. אפשר גם להוסיף אנשים ידנית.', added: 'נוסף',
    settings: 'הגדרות', backupTitle: 'גיבוי והעברה למכשיר חדש', backupHelp: 'יוצרים טקסט מוצפן בסיסמה עם כל האנשים, הקבוצות וההגדרות. שולחים אותו לעצמכם (למשל בוואטסאפ) ובמכשיר החדש מדביקים אותו כאן.', password: 'סיסמה (לפחות 6 תווים)', makeBackup: 'יצירת גיבוי', copy: 'העתקה', share: 'שיתוף', copied: 'הועתק', backupText: 'טקסט הגיבוי',
    importTitle: 'שחזור מגיבוי', pasteHere: 'הדביקו כאן את טקסט הגיבוי', importMerge: 'הוספה למה שיש כאן', importReplace: 'החלפת הכול', doImport: 'שחזור', 'e.weak': 'הסיסמה קצרה מדי', 'e.password': 'סיסמה שגויה או גיבוי פגום', 'e.format': 'זה לא נראה כמו גיבוי של myMan', imported: 'שוחזרו {n} אנשים', working: 'רגע...',
    driveMode: 'מצב נהיגה', driveShow: 'הצגה במצב נהיגה',
    ring: 'מסגרת פרופיל', noRing: 'ללא', avatarPoke: 'לחצו על הדמות', animations: 'דמויות מונפשות', animationsHint: 'ברשימה ובעריכה. בטלפון עם מצב חיסכון או "הפחתת תנועה" הדמויות יישארו עומדות.', gallery: 'גלריית דמויות ואנימציות', galleryHint: 'כל הדמויות המונפשות, ההבעות, האפקטים והמסגרות. לחצו כדי לראות.', galleryChars: 'דמויות', galleryEffects: 'אפקטים', galleryRings: 'מסגרות פרופיל',
    'st.happy': 'שמחה', 'st.tap': 'נגיעה', 'st.pickme': 'בחרו בי', 'ex.neutral': 'רגיל', 'ex.blink': 'קריצה', 'ex.smile': 'חיוך', 'ex.oh': 'וואו',
    wManager: 'ניהול ווידג׳טים', widget: 'ווידג׳ט', wDemo: 'ווידג׳ט לדוגמה', wPreview: 'תצוגה מקדימה של הווידג׳ט', wHint: 'כל ווידג׳ט במסך הבית יכול להיראות אחרת: עיצוב, גודל שורות, קבוצה אחת בלבד וכותרת משלו.', wNoNative: 'בטלפון אנדרואיד אפשר לעצב את הווידג׳טים עצמם. כאן אפשר לשמור עיצובים.', wNone: 'עדיין אין ווידג׳ט במסך הבית. לחצו לחיצה ארוכה על המסך ובחרו ווידג׳טים, או הוסיפו מכאן.', wAdd: 'הוספת ווידג׳ט למסך הבית',
    wTheme: 'עיצוב', wSize: 'גודל שורות', wGroup: 'קבוצה', wAllGroups: 'כל הקבוצות', wTitle: 'כותרת (לא חובה)', wMode: 'תצוגה כשיש כמה קבוצות', wSave: 'שמירה בווידג׳ט', wSaved: 'נשמר', wSaveFailed: 'לא הצלחנו לשמור', wSaveDesign: 'שמירה כעיצוב', wDesignName: 'שם לעיצוב', wDesignSaved: 'העיצוב נשמר', wDesigns: 'עיצובים שמורים', wApplyDesign: 'החלת עיצוב שמור...', wDesign: 'עיצוב', wSample1: 'משה כהן', wSample2: 'דנה לוי', remove: 'מחיקה',
    'wt.auto': 'לפי המכשיר', 'wt.light': 'בהיר', 'wt.dark': 'כהה', 'wt.sunset': 'שקיעה', 'wt.ocean': 'אוקיינוס', 'wt.forest': 'יער', 'wt.glass': 'זכוכית', 'ws.comfortable': 'רגיל', 'ws.compact': 'צפוף', 'wm.tabs': 'לשוניות', 'wm.folders': 'תיקיות',
    language: 'שפה', langHe: 'עברית', langEn: 'English',
    updates: 'עדכונים', curVersion: 'הגרסה שלך', checkNow: 'בדיקת עדכון', autoCheck: 'בדיקה אוטומטית פעם ביום', 'u.checking': 'בודק...', 'u.latest': 'יש לך את הגרסה האחרונה', 'u.available': 'גרסה {v} זמינה', installUpdate: 'הורדה והתקנה', 'u.downloading': 'מוריד... {p}%', 'u.installing': 'ההתקנה מתחילה, אשרו במסך שייפתח', 'u.permission': 'אפשרו התקנה מ-myMan במסך שנפתח, ואז לחצו שוב', 'u.error': 'לא הצלחנו (בדקו חיבור לאינטרנט). אפשר לנסות שוב', 'u.sha': 'הקובץ שהורד לא תקין ולכן לא הותקן', updateBanner: 'גרסה חדשה של myMan זמינה', updateNote: 'הבדיקה פונה רק אל GitHub של האפליקציה ולא שולחת מידע אישי.',
    needName: 'כתבו שם', moveUp: 'למעלה', moveDown: 'למטה', close: 'סגירה', search: 'חיפוש', noResults: 'לא נמצא',
    'a.call': 'שיחה', 'a.whatsapp': 'וואטסאפ', 'a.whatsappCall': 'שיחת וואטסאפ', 'a.whatsappVideo': 'וידאו בוואטסאפ', 'a.sms': 'הודעת SMS', 'a.email': 'אימייל',
    'g.family': 'משפחה', 'g.friends': 'חברים', 'g.work': 'עבודה',
    'c.coral': 'קורל', 'c.violet': 'סגול', 'c.teal': 'טורקיז', 'c.amber': 'ענבר', 'c.green': 'ירוק', 'c.ink': 'כהה',
  },
  en: {
    appName: 'myMan', tagline: 'My closest people, one tap away', version: 'Version',
    people: 'People', add: 'Add person', addGroup: 'New group', groups: 'Groups', name: 'Name', phone: 'Phone', email: 'E-mail', save: 'Save', cancel: 'Cancel',
    remove: 'Remove', edit: 'Edit', moveTo: 'Move to group', defaultAction: 'Default action', avatar: 'Avatar', group: 'Group', menu: 'Menu', drag: 'Drag to reorder',
    empty: 'Nobody here yet. Add the people closest to you.', emptyGroup: 'This group is empty. Drag people here or add new ones.',
    deleteGroup: 'Delete group (people move to the first group)', rename: 'Rename', color: 'Colour',
    fromContacts: 'From contacts', contactsHint: 'Search a contact to add them', contactsAllow: 'To pick people from your contacts, allow access. Your data stays on this device.', allow: 'Allow access', contactsDenied: 'Access was not granted. You can still add people by hand.', added: 'Added',
    settings: 'Settings', backupTitle: 'Backup and move to a new device', backupHelp: 'Creates a password-encrypted text with all your people, groups and settings. Send it to yourself (e.g. on WhatsApp) and paste it here on the new device.', password: 'Password (at least 6 characters)', makeBackup: 'Create backup', copy: 'Copy', share: 'Share', copied: 'Copied', backupText: 'Backup text',
    importTitle: 'Restore from a backup', pasteHere: 'Paste the backup text here', importMerge: 'Add to what is here', importReplace: 'Replace everything', doImport: 'Restore', 'e.weak': 'The password is too short', 'e.password': 'Wrong password or damaged backup', 'e.format': 'This does not look like a myMan backup', imported: 'Restored {n} people', working: 'One moment...',
    driveMode: 'Driving mode', driveShow: 'Show in driving mode',
    ring: 'Profile ring', noRing: 'None', avatarPoke: 'Tap the character', animations: 'Animated characters', animationsHint: 'In the list and the editor. With battery saver or "reduce motion" on the phone, characters stay still.', gallery: 'Characters and animations gallery', galleryHint: 'All animated characters, expressions, effects and rings. Tap to see them move.', galleryChars: 'Characters', galleryEffects: 'Effects', galleryRings: 'Profile rings',
    'st.happy': 'Happy', 'st.tap': 'Tap', 'st.pickme': 'Pick me', 'ex.neutral': 'Neutral', 'ex.blink': 'Blink', 'ex.smile': 'Smile', 'ex.oh': 'Oh',
    wManager: 'Manage widgets', widget: 'Widget', wDemo: 'Sample widget', wPreview: 'Widget preview', wHint: 'Each widget on the home screen can look different: design, row size, one group only, and its own title.', wNoNative: 'On an Android phone you can style the widgets themselves. Here you can save designs.', wNone: 'No widget on the home screen yet. Long-press the screen and pick Widgets, or add one from here.', wAdd: 'Add a widget to the home screen',
    wTheme: 'Design', wSize: 'Row size', wGroup: 'Group', wAllGroups: 'All groups', wTitle: 'Title (optional)', wMode: 'View when there are several groups', wSave: 'Save to widget', wSaved: 'Saved', wSaveFailed: 'Could not save', wSaveDesign: 'Save as design', wDesignName: 'Design name', wDesignSaved: 'Design saved', wDesigns: 'Saved designs', wApplyDesign: 'Apply a saved design...', wDesign: 'Design', wSample1: 'Moshe Cohen', wSample2: 'Dana Levi', remove: 'Delete',
    'wt.auto': 'Follow phone', 'wt.light': 'Light', 'wt.dark': 'Dark', 'wt.sunset': 'Sunset', 'wt.ocean': 'Ocean', 'wt.forest': 'Forest', 'wt.glass': 'Glass', 'ws.comfortable': 'Regular', 'ws.compact': 'Compact', 'wm.tabs': 'Tabs', 'wm.folders': 'Folders',
    language: 'Language', langHe: 'עברית', langEn: 'English',
    updates: 'Updates', curVersion: 'Your version', checkNow: 'Check for update', autoCheck: 'Check automatically once a day', 'u.checking': 'Checking...', 'u.latest': 'You have the latest version', 'u.available': 'Version {v} is available', installUpdate: 'Download and install', 'u.downloading': 'Downloading... {p}%', 'u.installing': 'Installing - confirm on the screen that opens', 'u.permission': 'Allow installs from myMan on the screen that opened, then tap again', 'u.error': 'Could not finish (check your internet connection). You can try again', 'u.sha': 'The downloaded file did not check out, so it was not installed', updateBanner: 'A new version of myMan is available', updateNote: 'The check talks only to the app\'s GitHub page and sends no personal data.',
    needName: 'Enter a name', moveUp: 'Up', moveDown: 'Down', close: 'Close', search: 'Search', noResults: 'No results',
    'a.call': 'Call', 'a.whatsapp': 'WhatsApp', 'a.whatsappCall': 'WhatsApp call', 'a.whatsappVideo': 'WhatsApp video', 'a.sms': 'SMS', 'a.email': 'E-mail',
    'g.family': 'Family', 'g.friends': 'Friends', 'g.work': 'Work',
    'c.coral': 'Coral', 'c.violet': 'Violet', 'c.teal': 'Teal', 'c.amber': 'Amber', 'c.green': 'Green', 'c.ink': 'Dark',
  },
};
/** Hebrew is the default on every phone; English only when the person chose it in Settings (stored per device). */
const saved = (() => { try { return globalThis.localStorage?.getItem('myman.lang'); } catch { return null; } })();
export const LANG = saved === 'en' ? 'en' : 'he';
export const setLang = (l) => { try { globalThis.localStorage?.setItem('myman.lang', l === 'en' ? 'en' : 'he'); } catch { /* ignore */ } };
export const t = (k, lang = LANG) => STRINGS[lang]?.[k] ?? STRINGS.he[k] ?? k;
