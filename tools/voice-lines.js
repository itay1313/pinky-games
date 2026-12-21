// Every sentence the built-in games say out loud. `node tools/voice-lines.js > lines.json`, then tools/voice.sh records them.
// The key is the same small hash Pinky.say() computes in the browser, so a game finds its clip without a lookup table.
const fs = require('fs'), vm = require('vm'), root = __dirname + '/../';
const ctx = { window: {}, module: undefined }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(root + 'shared/animals.js', 'utf8'), ctx); vm.runInContext(fs.readFileSync(root + 'games/fashion/looks.js', 'utf8') + ';this.Looks=Looks', ctx);
const A = ctx.window.Animals, L = ctx.Looks, src = f => fs.readFileSync(root + f, 'utf8');
const lines = new Set(), add = s => lines.add(s.trim());
// spa
const salon = src('games/salon/index.html');
Object.values(eval('(' + salon.match(/const SAY = (\{[^}]*\})/)[1] + ')')).forEach(add);
const SPOKEN = eval('(' + salon.match(/const SPOKEN = (\{.*\});/)[1] + ')');
for (const t of Object.values(SPOKEN)) for (const v of Object.values(t)) if (v) add('אפשר בבקשה ' + v + '?');
['תודה! בדיוק מה שרציתי', 'וואו, עכשיו הכול מושלם! מצלמים?', 'איזה יופי!'].forEach(add);
// memory
['תסתכלו טוב טוב', 'כל הכבוד!'].forEach(add); Object.values(A.KINDS).forEach(k => add(k.name));
// moon
eval(src('games/moon/index.html').match(/const WORDS = (\[.*?\]\]);/)[0].replace('const WORDS', 'var MW')); MW.forEach(w => add(w[0].replace('_', w[1])));
// fashion
const fashion = src('games/fashion/index.html');
['את התמונה הזאת לא הצלחתי לפתוח', 'קודם מציירים משהו, ואז תופרים', 'ואולי ככה?', 'הנה עוד רעיון', 'ומה עם זה?', 'הפתעה!', 'שמלה', 'חצאית', 'מכנסיים', 'מכנסיים קצרים', 'אוברול', 'איזה סטייל!', 'מהמם!', 'בראבו!', 'וואו!'].forEach(add);
eval('var SUG=' + fashion.match(/pick\((\['חתול'[^\]]*\])\)/)[1]); SUG.forEach(w => add(`אולי ${w}?`));
add(`חליפה ${L.plan(null, 0, 'auto').say}!`);
for (const w of Object.keys(L.WORDS)) { const n = L.WORDS[w][0], th = L.WORDS[w][1], s = L.plan(w, 0, 'auto').say; add(n); add(`${n}?`); add(th === 'wear' ? `${n}, ${s}!` : `חליפת ${n} ${s}!`); }
// newer games list their lines in games/<id>/lines.json
for (const d of fs.readdirSync(root + 'games')) { const f = root + 'games/' + d + '/lines.json'; if (fs.existsSync(f)) JSON.parse(fs.readFileSync(f, 'utf8')).forEach(add); }
const key = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
const out = {}; for (const s of lines) out[key(s)] = s; process.stdout.write(JSON.stringify(out, null, 1));
