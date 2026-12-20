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

## איך זה בנוי
- `shared/animals.js`: משפחת החיות המצוירת. לכולן אותו מבנה ראש וגוף, אז כל כובע מתאים לכל חיה.
- `shared/pinky.js`: צלילים, דיבור בעברית, שמירה במכשיר, קונפטי.
- `games.js`: קטלוג המשחקים. `covers.js`: ציורי הכריכות.
- `app.js`: דף הבית והנגן. קישור ישיר למשחק: `/#play=moon`.

## משחק חדש
מוסיפים אובייקט ל-`games.js` וכריכה עם אותו `id` ל-`covers.js`. משחק חיצוני חייב לאפשר הטמעה ב-iframe, אחרת מסמנים `embed: false`.

## הרצה מקומית
```bash
python3 -m http.server 4173
```

## The fashion studio's drawing recognition

`games/fashion/doodle.bin` is DoodleNet (trained on Google's Quick, Draw! data, from ml5-data-and-models, MIT licence), stored at 8 bits per weight. `brain.js` runs it in plain JavaScript in the browser: no server, no API key, nothing leaves the device. When a child taps a different guess, the network's impression of that drawing is kept in localStorage, so the next similar drawing gets the child's own word.
