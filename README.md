# Pinky

אתר משחקים לילדים ולמשפחה. רץ ישר בדפדפן, בלי התקנות ובלי תהליך build.

| משחק | גיל | איפה |
|---|---|---|
| הספא של החיות | 3+ | `games/salon` |
| עד הירח | 7+ | `games/moon` |
| מגדל גלידה (לשניים) | 4+ | `games/icecream` |
| זיכרון קסום | 3+ | `games/memory` |
| גן החיות של נלי | 2+ | nelly-zoo.vercel.app |
| פלופ! צלילה אל הביוב | 6+ | plop-game.vercel.app |
| סטודיו אופנה | 4+ | games/fashion (זיהוי ציורים בדפדפן, בלי שרת) |
| המאפייה של פינקי | 3+ | `games/bakery` |
| תזמורת בחצר | 4+ | `games/orchestra` |
| צינורות בגינה | 5+ | `games/pipes` (30 שלבים) |
| הוקי על הקרח | 5+ | `games/hockey` (שתיים על מסך אחד, או נגד המחשב) |
| כותבים אותיות | 5+ | `games/letters` (כתיבת אותיות דפוס, הצליל הראשון, מרוץ כתיבה) |
| בונים מילים | 5+ | `games/words` (בונים מילה מאותיות, עם ניקוד ובלי) |
| הדוכן של פינקי | 5+ | `games/math` (ספירה וכסף לקטנים, כפל, חילוק ושברים לגדולים) |
| הכתבה קסומה | 6+ | `games/spelling` (הכתבה עם מקלדת עברית ותיקון טעויות) |
| ציור נסתר | 5+ | `games/nonogram` (30 חידות היגיון שמגלות ציור) |
| ביצי הפתעה | 2+ | `games/eggs` (בוקעים ביצים, מטפלים בתינוקות ומכבים את האור. אלבום של 12) |

## איך זה בנוי
- `shared/animals.js`: משפחת החיות המצוירת. לכולן אותו מבנה ראש וגוף, אז כל כובע מתאים לכל חיה.
- `shared/pinky.js`: צלילים, מוזיקה רכה, דיבור בעברית, שמירה במכשיר, קונפטי.
- `voice/`: כל המשפטים שהמשחקים אומרים, מוקלטים מראש בקול עצבי טבעי. `P.say(text)` מנגן את הקובץ, ורק אם אין קובץ נופל לקול של המכשיר.
- `games.js`: קטלוג המשחקים. `covers.js`: ציורי הכריכות.
- `app.js`: דף הבית והנגן. קישור ישיר למשחק: `/#play=moon`.

## משחק חדש
מוסיפים אובייקט ל-`games.js` וכריכה עם אותו `id` ל-`covers.js`, ומריצים `node tools/seo.js`: הוא מעדכן את הנתונים המובנים, שאלות ההורים, `sitemap.xml`, `llms.txt` ואת תגיות ה-head של כל משחק.

הקוד של כל משחק יושב ב-`games/<id>/game.js` ולא בתוך ה-HTML: מדיניות האבטחה (`vercel.json`) חוסמת סקריפטים מוטמעים. משחק חיצוני חייב לאפשר הטמעה ב-iframe, אחרת מסמנים `embed: false`.

## דיבור
משפט חדש? משחק חדש שם את המשפטים שלו ב-`games/<id>/lines.json`, ואז מקליטים:
```bash
pip install edge-tts
tools/voice.sh
```
הסקריפט אוסף כל משפט מכל המשחקים, מקליט רק את מה שחסר (he-IL-HilaNeural) ומוחק קבצים שאף משחק כבר לא אומר. שם הקובץ הוא hash של הטקסט, אז שינוי של מילה אחת מקליט מחדש רק את המשפט הזה.

## תמונת השיתוף והאייקונים
`tools/og.html` ו-`tools/icon.html` הם המקור. `tools/og.sh` מצלם אותם עם Chrome ומייצר `og.png`, `icon-512.png`, `icon-192.png` ו-`apple-touch-icon.png`.

## הרצה מקומית
```bash
python3 -m http.server 4173
```

## The fashion studio's drawing recognition

`games/fashion/doodle.bin` is DoodleNet (trained on Google's Quick, Draw! data, from ml5-data-and-models, MIT licence), stored at 8 bits per weight. `brain.js` runs it in plain JavaScript in the browser: no server, no API key, nothing leaves the device. When a child taps a different guess, the network's impression of that drawing is kept in localStorage, so the next similar drawing gets the child's own word.
