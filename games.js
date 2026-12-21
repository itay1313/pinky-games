// Pinky game catalog. To add a game: append an object here and a cover in covers.js.
//   id       slug, used for favourites, recently played and links (#play=id)
//   line     one short line under the title
//   url      the game (must allow framing, otherwise set embed: false to open a new tab)
//   who      which doors it sits behind: 'little' | 'big' | 'duo'
//   bg, ink  card colours
const GAMES = [
  { id: 'salon', title: 'הספא של החיות', line: 'מקלחים, מייבשים, מלבישים ומצלמים', url: '/games/salon/', embed: true, who: ['little'], age: '3+', bg: '#2bb3a3', ink: '#fff' },
  { id: 'moon', title: 'עד הירח', line: 'קופצים מענן לענן, פותרים חידות ומשחררים חיות', url: '/games/moon/', embed: true, who: ['big'], age: '7+', bg: '#2c2b63', ink: '#fff3c9' },
  { id: 'icecream', title: 'מגדל גלידה', line: 'לשניים, על אותו מסך', url: '/games/icecream/', embed: true, who: ['little', 'big', 'duo'], age: '4+', bg: '#ffc93c', ink: '#4a1030' },
  { id: 'bakery', isNew: true, title: 'המאפייה של פינקי', line: 'אופים לכל חיה בדיוק את העוגה שהיא חולמת עליה', url: '/games/bakery/', embed: true, who: ['little', 'big'], age: '3+', bg: '#c9733f', ink: '#fff6e6' },
  { id: 'orchestra', isNew: true, title: 'תזמורת בחצר', line: 'כל חיה מנגנת צליל, ואתם המנצחים', url: '/games/orchestra/', embed: true, who: ['little', 'big'], age: '4+', bg: '#3d8b4f', ink: '#fff6e6' },
  { id: 'pipes', isNew: true, title: 'צינורות בגינה', line: 'מסובבים צינורות עד שהמים מגיעים לפרחים', url: '/games/pipes/', embed: true, who: ['little', 'big'], age: '5+', bg: '#5e9f4b', ink: '#fff6e6' },
  { id: 'hockey', isNew: true, title: 'הוקי על הקרח', line: 'שתיים מול אותו מסך, או לבד נגד המחשב', url: '/games/hockey/', embed: true, who: ['little', 'big', 'duo'], age: '5+', bg: '#5fb3dc', ink: '#4a1030' },
  { id: 'nelly-zoo', title: 'גן החיות של נלי', line: 'לוחצים ושומעים איך כל חיה נשמעת', url: 'https://nelly-zoo.vercel.app', embed: true, who: ['little'], age: '2+', bg: '#7cc06a', ink: '#4a1030' },
  { id: 'plop', title: 'פלופ! צלילה אל הביוב', line: 'קקי גיבור־על נגד קקי ענק', url: 'https://plop-game.vercel.app', embed: true, who: ['big'], age: '6+', bg: '#1c8577', ink: '#fff' },
  { id: 'magic-memory', title: 'זיכרון קסום', line: 'הופכים קלפים ומוצאים זוגות', url: '/games/memory/', embed: true, who: ['little', 'big'], age: '3+', bg: '#8fcdf5', ink: '#4a1030' },
  { id: 'dreamwear', title: 'סטודיו אופנה', line: 'מציירים משהו, והחתול מנחש ותופר ממנו בגד', url: '/games/fashion/', isNew: true, embed: true, who: ['little', 'big'], age: '4+', bg: '#f0385b', ink: '#fff' },
];
