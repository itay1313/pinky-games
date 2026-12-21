// Pinky game catalog. To add a game: append an object here and a cover in covers.js.
//   id       slug, used for favourites, recently played and links (#play=id)
//   line     one short line under the title
//   url      the game (must allow framing, otherwise set embed: false to open a new tab)
//   who      which doors it sits behind: 'little' | 'big' | 'duo'
//   bg, ink  card colours
const GAMES = [
  { id: 'letters', isNew: true, learn: true, title: 'כותבים אותיות', line: 'עוקבים אחרי הנקודה, והאות קמה לחיים', url: '/games/letters/', embed: true, who: ['little', 'big'], age: '5+', bg: '#24453d', ink: '#fff6e6' },
  { id: 'words', isNew: true, learn: true, title: 'בונים מילים', line: 'גוררים אותיות ובונים את המילה שבתמונה', url: '/games/words/', embed: true, who: ['little', 'big'], age: '5+', bg: '#ff8fb8', ink: '#4a1030' },
  { id: 'math', isNew: true, learn: true, title: 'הדוכן של פינקי', line: 'סופרים, משלמים, כופלים ומחלקים בדוכן של החיות', url: '/games/math/', embed: true, who: ['little', 'big'], age: '5+', bg: '#f0803c', ink: '#4a1030' },
  { id: 'spelling', isNew: true, learn: true, title: 'הכתבה קסומה', line: 'שומעים מילה, כותבים אותה ומבשלים שיקוי', url: '/games/spelling/', embed: true, who: ['big', 'little'], age: '6+', bg: '#8a2446', ink: '#fff6e6' },
  { id: 'nonogram', isNew: true, learn: true, title: 'ציור נסתר', line: 'סופרים משבצות, צובעים, ומגלים איזה ציור הסתתר', url: '/games/nonogram/', embed: true, who: ['little', 'big'], age: '5+', bg: '#2b52c4', ink: '#fff6e6' },
  { id: 'eggs', isNew: true, title: 'ביצי הפתעה', line: 'מקישים על ביצה, ומי שבוקע צריך אתכם', url: '/games/eggs/', embed: true, who: ['little'], age: '2+', bg: '#ffc2a6', ink: '#4a1030' },
  { id: 'salon', title: 'הספא של החיות', line: 'מקלחים, מייבשים, מלבישים ומצלמים', url: '/games/salon/', embed: true, who: ['little'], age: '3+', bg: '#2bb3a3', ink: '#4a1030' },
  { id: 'moon', title: 'עד הירח', line: 'קופצים מענן לענן, פותרים חידות ומשחררים חיות', url: '/games/moon/', embed: true, who: ['big'], age: '7+', bg: '#2c2b63', ink: '#fff3c9' },
  { id: 'icecream', title: 'מגדל גלידה', line: 'לשניים, על אותו מסך', url: '/games/icecream/', embed: true, who: ['little', 'big', 'duo'], age: '4+', bg: '#ffc93c', ink: '#4a1030' },
  { id: 'bakery', title: 'המאפייה של פינקי', line: 'אופים לכל חיה בדיוק את העוגה שהיא חולמת עליה', url: '/games/bakery/', embed: true, who: ['little', 'big'], age: '3+', bg: '#a85a2c', ink: '#fff6e6' },
  { id: 'orchestra', title: 'תזמורת בחצר', line: 'כל חיה מנגנת צליל, ואתם המנצחים', url: '/games/orchestra/', embed: true, who: ['little', 'big'], age: '4+', bg: '#337a43', ink: '#fff6e6' },
  { id: 'pipes', title: 'צינורות בגינה', line: 'מסובבים צינורות עד שהמים מגיעים לפרחים', url: '/games/pipes/', embed: true, who: ['little', 'big'], age: '5+', bg: '#5e9f4b', ink: '#4a1030' },
  { id: 'hockey', title: 'הוקי על הקרח', line: 'שתיים מול אותו מסך, או לבד נגד המחשב', url: '/games/hockey/', embed: true, who: ['little', 'big', 'duo'], age: '5+', bg: '#5fb3dc', ink: '#4a1030' },
  { id: 'nelly-zoo', title: 'גן החיות של נלי', line: 'לוחצים ושומעים איך כל חיה נשמעת', url: 'https://nelly-zoo.vercel.app', embed: true, who: ['little'], age: '2+', bg: '#7cc06a', ink: '#4a1030' },
  { id: 'plop', title: 'פלופ! צלילה אל הביוב', line: 'קקי גיבור־על נגד קקי ענק', url: 'https://plop-game.vercel.app', embed: true, who: ['big'], age: '6+', bg: '#176f63', ink: '#fff' },
  { id: 'magic-memory', title: 'זיכרון קסום', line: 'הופכים קלפים ומוצאים זוגות', url: '/games/memory/', embed: true, who: ['little', 'big'], age: '3+', bg: '#8fcdf5', ink: '#4a1030' },
  { id: 'dreamwear', title: 'סטודיו אופנה', line: 'מציירים משהו, והחתול מנחש ותופר ממנו בגד', url: '/games/fashion/', embed: true, who: ['little', 'big'], age: '4+', bg: '#d62850', ink: '#fff' },
];
