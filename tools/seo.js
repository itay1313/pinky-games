// Keeps everything search engines and AI assistants read in step with games.js.
// Run after adding or renaming a game:  node tools/seo.js
// Writes: the JSON-LD and parents' FAQ in index.html, the <head> tags of every game page,
// sitemap.xml and llms.txt.
const fs = require('fs'), vm = require('vm'), root = __dirname + '/../';
const SITE = 'https://games.itaycode.com';
const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(root + 'games.js', 'utf8') + ';this.GAMES = GAMES', ctx);
const GAMES = ctx.GAMES, today = new Date().toISOString().slice(0, 10);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (g) => g.url.startsWith('http') ? g.url : SITE + g.url;
const age = (g) => parseInt(g.age, 10);
const learn = GAMES.filter(g => g.learn), duo = GAMES.filter(g => g.who.includes('duo'));
const names = (list) => list.map(g => g.title).join(', ');

// One source for the visible FAQ and its structured data, so they never disagree.
const FAQ = [
  ['למי זה מתאים?', `לילדים מגיל שנתיים ועד בערך תשע, ולהורים שמשחקים איתם. על כל משחק כתוב מאיזה גיל הוא, ויש דלתות נפרדות לקטנים, לגדולים ולמי שמשחק בשניים.`],
  ['כמה זה עולה?', 'כלום. אין תשלום, אין פרסומות, אין קניות בתוך המשחק ואין הרשמה.'],
  ['צריך להתקין משהו?', 'לא. פותחים את האתר בטלפון, בטאבלט או במחשב ומשחקים. מי שרוצה יכול להוסיף אותו למסך הבית, והוא ייפתח כמו אפליקציה.'],
  ['אילו משחקים מלמדים משהו?', learn.map(g => `${g.title}: ${g.line}`).join('. ') + '.'],
  ['אפשר לשחק בשניים?', `כן. ${names(duo)} נבנו לשני שחקנים על אותו מסך, ובהוקי אפשר גם לשחק לבד נגד המחשב.`],
  ['מה עם פרטיות?', 'האתר לא אוסף מידע על הילדים ואין בו חשבונות. ההתקדמות והמשחקים האהובים נשמרים רק במכשיר. גם זיהוי הציורים בסטודיו האופנה רץ בתוך הדפדפן ולא שולח כלום לשרת. אנחנו סופרים רק כמה פעמים נפתח כל משחק, בלי עוגיות ובלי לזהות אף אחד.'],
  ['באיזו שפה המשחקים?', 'בעברית. כל מה שהמשחקים אומרים מוקלט בקול, כך שגם ילדים שעוד לא קוראים יכולים לשחק לבד.'],
];

const genre = (g) => g.learn ? ['Educational', 'Puzzle'] : g.who.includes('duo') ? ['Party', 'Arcade'] : ['Casual'];
const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: 'Pinky', alternateName: 'פינקי, משחקים לכל המשפחה', inLanguage: 'he', description: `${GAMES.length} משחקים לילדים בעברית, חינם ובלי התקנה.`, publisher: { '@id': SITE + '/#maker' } },
    { '@type': 'Person', '@id': SITE + '/#maker', name: 'itaycode', url: 'https://itaycode.com' },
    { '@type': 'ItemList', '@id': SITE + '/#games', name: 'המשחקים של Pinky', numberOfItems: GAMES.length,
      itemListElement: GAMES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, item: {
        '@type': 'VideoGame', name: g.title, description: g.line, url: abs(g), inLanguage: 'he',
        genre: genre(g), gamePlatform: 'Web browser', applicationCategory: 'GameApplication', operatingSystem: 'Any',
        playMode: g.who.includes('duo') ? ['SinglePlayer', 'MultiPlayer'] : 'SinglePlayer',
        typicalAgeRange: `${age(g)}-10`, isAccessibleForFree: true, isFamilyFriendly: true,
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'ILS' }, image: SITE + '/og.png', author: { '@id': SITE + '/#maker' },
      } })) },
    { '@type': 'FAQPage', '@id': SITE + '/#faq', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ],
};

const swap = (html, tag, inner) => {
  const re = new RegExp(`(<!-- ${tag} -->)[\\s\\S]*?(<!-- /${tag} -->)`);
  if (!re.test(html)) throw new Error('missing marker ' + tag);
  return html.replace(re, `$1\n${inner}\n$2`);
};

// ---- index.html ----
let home = fs.readFileSync(root + 'index.html', 'utf8');
home = swap(home, 'seo:ld', `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
home = swap(home, 'seo:faq', FAQ.map(([q, a]) => `    <details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n'));
fs.writeFileSync(root + 'index.html', home);

// ---- game pages ----
for (const g of GAMES.filter(g => !g.url.startsWith('http'))) {
  const f = root + g.url.replace(/^\//, '') + 'index.html';
  let h = fs.readFileSync(f, 'utf8');
  const title = `${g.title}: משחק לילדים מגיל ${age(g)} | Pinky`;
  const desc = `${g.line}. משחק בעברית לילדים מגיל ${age(g)}, חינם, בלי פרסומות ובלי התקנה.`;
  const tags = [
    `<script src="/shared/move.js"></script>`,
    `<meta name="description" content="${esc(desc)}">`,
    `<link rel="canonical" href="${abs(g)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Pinky">`,
    `<meta property="og:locale" content="he_IL">`,
    `<meta property="og:url" content="${abs(g)}">`,
    `<meta property="og:title" content="${esc(g.title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:image" content="${SITE}/og.png">`,
    `<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">`,
    `<script defer src="/_vercel/insights/script.js"></script>`,
  ].join('\n');
  h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  h = /<!-- seo -->/.test(h) ? swap(h, 'seo', tags) : h.replace(/(<title>[^<]*<\/title>)/, `$1\n<!-- seo -->\n${tags}\n<!-- /seo -->`);
  fs.writeFileSync(f, h);
}

// ---- sitemap.xml ----
const urls = [{ loc: SITE + '/', pri: '1.0' }, ...GAMES.filter(g => !g.url.startsWith('http')).map(g => ({ loc: abs(g), pri: '0.8' }))];
fs.writeFileSync(root + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.pri}</priority></url>`).join('\n')}
</urlset>
`);

// ---- llms.txt: a plain summary for AI assistants ----
const line = (g) => `- [${g.title}](${abs(g)}): ${g.line}. גיל ${g.age}.${g.who.includes('duo') ? ' לשניים על אותו מסך.' : ''}`;
fs.writeFileSync(root + 'llms.txt', `# Pinky

> Pinky (${SITE}) is a free collection of ${GAMES.length} Hebrew-language browser games for children aged about 2 to 9 and their families. No ads, no sign-up, no install, no in-app purchases. Works on phones, tablets and computers. Progress stays on the device; nothing about the child is collected. Made by itaycode (https://itaycode.com).

Pinky הוא אוסף חינמי של ${GAMES.length} משחקים בעברית לילדים מגיל שנתיים עד תשע ולמשפחה. בלי פרסומות, בלי הרשמה ובלי התקנה. כל מה שהמשחקים אומרים מוקלט בקול, כך שגם ילדים שעוד לא קוראים משחקים לבד.

## משחקים שמלמדים (Learning games)

${learn.map(line).join('\n')}

## משחקים בשביל הכיף (Just for fun)

${GAMES.filter(g => !g.learn).map(line).join('\n')}

## שאלות של הורים (FAQ)

${FAQ.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}
`);

console.log(`ok: ${GAMES.length} games, ${urls.length} urls, ${FAQ.length} questions`);
