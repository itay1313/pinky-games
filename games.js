// Pinky game catalog. To add a game: append an object here and a cover in covers.js.
//   id       slug, used for favourites, recently played and links (#play=id)
//   line     one short line under the title
//   url      the game (must allow framing, otherwise set embed: false to open a new tab)
//   who      which doors it sits behind: 'little' | 'big' | 'duo'
//   bg, ink  card colours
const GAMES = [
  { id: 'salon', isNew: true, title: 'הספא של החיות', line: 'מקלחים, מייבשים, מלבישים ומצלמים', url: '/games/salon/', embed: true, who: ['little'], age: '3+', bg: '#2bb3a3', ink: '#fff' },
  { id: 'moon', isNew: true, title: 'עד הירח', line: 'קופצים מענן לענן, פותרים חידות ומשחררים חיות', url: '/games/moon/', embed: true, who: ['big'], age: '7+', bg: '#2c2b63', ink: '#fff3c9' },
  { id: 'icecream', isNew: true, title: 'מגדל גלידה', line: 'לשניים, על אותו מסך', url: '/games/icecream/', embed: true, who: ['little', 'big', 'duo'], age: '4+', bg: '#ffc93c', ink: '#4a1030' },
  { id: 'nelly-zoo', title: 'גן החיות של נלי', line: 'לוחצים ושומעים איך כל חיה נשמעת', url: 'https://nelly-zoo.vercel.app', embed: true, who: ['little'], age: '2+', bg: '#7cc06a', ink: '#4a1030' },
  { id: 'plop', title: 'פלופ! צלילה אל הביוב', line: 'קקי גיבור־על נגד קקי ענק', url: 'https://plop-game.vercel.app', embed: true, who: ['big'], age: '6+', bg: '#1c8577', ink: '#fff' },
  { id: 'magic-memory', title: 'זיכרון קסום', line: 'הופכים קלפים ומוצאים זוגות', url: '/games/memory/', embed: true, who: ['little', 'big'], age: '3+', bg: '#8fcdf5', ink: '#4a1030' },
  { id: 'dreamwear', title: 'סטודיו אופנה', line: 'מציירים משהו, והחתול מנחש ותופר ממנו בגד', url: '/games/fashion/', isNew: true, embed: true, who: ['little', 'big'], age: '4+', bg: '#f0385b', ink: '#fff' },
];
