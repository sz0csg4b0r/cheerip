'use strict';

/**
 * Tesztadatok. Minden teszt user jelszava: Jelszo123!
 * A dátumok "most"-hoz képest relatívak (perc), így a feed mindig friss.
 */

const PASSWORD = 'Jelszo123!';

const users = [
  {
    username: 'nagyp', displayName: 'Nagy Péter', email: 'nagyp@cheerip.test',
    bio: 'Backend fejlesztő, hétvégén a Balatonon vitorlázom. ⛵', birthYear: 1990,
    city: 'Budapest', website: 'https://example.com/nagyp',
    educations: [{ school: 'Budapesti Műszaki és Gazdaságtudományi Egyetem', level: 'UNIVERSITY', fromYear: 2009, toYear: 2014 }],
    works: [{ company: 'EPAM Systems', position: 'Senior Node.js fejlesztő', fromYear: 2018, toYear: null }],
    interests: ['Programozás', 'Vitorlázás', 'Fotózás'],
  },
  {
    username: 'kissanna', displayName: 'Kiss Anna', email: 'kissanna@cheerip.test',
    bio: 'UX designer. Kávé, futás, társasjátékok.', birthYear: 1994,
    city: 'Budapest', website: null,
    educations: [{ school: 'Eötvös Loránd Tudományegyetem', level: 'UNIVERSITY', fromYear: 2013, toYear: 2018 }],
    works: [{ company: 'Prezi', position: 'Product designer', fromYear: 2019, toYear: null }],
    interests: ['Futás', 'Társasjátékok', 'Fotózás'],
  },
  {
    username: 'szabozoli', displayName: 'Szabó Zoltán', email: 'szabozoli@cheerip.test',
    bio: 'Debreceni mérnök, kosaras apuka.', birthYear: 1987,
    city: 'Debrecen', website: null,
    educations: [{ school: 'Debreceni Egyetem', level: 'UNIVERSITY', fromYear: 2006, toYear: 2011 }],
    works: [{ company: 'Bosch', position: 'Rendszermérnök', fromYear: 2015, toYear: null }],
    interests: ['Kosárlabda', 'Programozás', 'Sakk'],
  },
  {
    username: 'tothemese', displayName: 'Tóth Emese', email: 'tothemese@cheerip.test',
    bio: 'Szegedi doktorandusz. Napraforgó-mániás. 🌻', birthYear: 1997,
    city: 'Szeged', website: null,
    educations: [
      { school: 'Radnóti Miklós Kísérleti Gimnázium', level: 'SECONDARY', fromYear: 2011, toYear: 2015 },
      { school: 'Szegedi Tudományegyetem', level: 'UNIVERSITY', fromYear: 2015, toYear: null },
    ],
    works: [],
    interests: ['Olvasás', 'Kertészkedés', 'Jóga'],
  },
  {
    username: 'horvathbence', displayName: 'Horváth Bence', email: 'horvathbence@cheerip.test',
    bio: 'Győri autós srác, hétvégén túrázom.', birthYear: 1992,
    city: 'Győr', website: null,
    educations: [{ school: 'Széchenyi István Egyetem', level: 'UNIVERSITY', fromYear: 2011, toYear: 2016 }],
    works: [{ company: 'Audi Hungaria', position: 'Minőségügyi mérnök', fromYear: 2016, toYear: null }],
    interests: ['Túrázás', 'Kerékpározás', 'Foci'],
  },
  {
    username: 'vargalili', displayName: 'Varga Lili', email: 'vargalili@cheerip.test',
    bio: 'Pécsi borbarát és amatőr szakács.', birthYear: 1989,
    city: 'Pécs', website: null,
    educations: [{ school: 'Pécsi Tudományegyetem', level: 'UNIVERSITY', fromYear: 2008, toYear: 2013 }],
    works: [{ company: 'OTP Bank', position: 'Elemző', fromYear: 2014, toYear: null }],
    interests: ['Főzés', 'Borászat', 'Utazás'],
  },
];

// [követő, követett]
const follows = [
  ['nagyp', 'kissanna'], ['nagyp', 'szabozoli'], ['nagyp', 'vargalili'],
  ['kissanna', 'nagyp'], ['kissanna', 'tothemese'],
  ['szabozoli', 'nagyp'], ['szabozoli', 'horvathbence'],
  ['tothemese', 'kissanna'], ['tothemese', 'vargalili'],
  ['horvathbence', 'nagyp'], ['horvathbence', 'szabozoli'],
  ['vargalili', 'nagyp'], ['vargalili', 'tothemese'],
];

// minutesAgo: mennyi perce készült. image: seeders/assets alatti fájlnév.
const posts = [
  { key: 'balaton', author: 'nagyp', type: 'IMAGE', text: 'Balaton, reggel 6-kor', image: 'balaton.jpg', minutesAgo: 600 },
  { key: 'release', author: 'nagyp', type: 'TEXT', text: 'Ma végre elkészült az új feed lekérdezés, kurzoros lapozással. 🚀', minutesAgo: 420 },
  { key: 'futas', author: 'kissanna', type: 'TEXT', text: 'Reggeli 10 km a Margitszigeten. Ki jön holnap is?', minutesAgo: 560 },
  { key: 'tarsas', author: 'kissanna', type: 'TEXT', text: 'Péntek esti társasjáték-ajánló: Azul, Cascadia, Wingspan. Melyik a kedvencetek?', minutesAgo: 120 },
  { key: 'debrecen', author: 'szabozoli', type: 'TEXT', text: 'Virágkarnevál előtt egy héttel már most tömeg van Debrecenben.', minutesAgo: 900 },
  { key: 'kosar', author: 'szabozoli', type: 'TEXT', text: 'U12-es meccs: a fiam csapata 48–46-ra nyert! 🏀', minutesAgo: 75 },
  { key: 'napraforgo', author: 'tothemese', type: 'IMAGE', text: 'Napraforgómező Szeged mellett', image: 'napraforgo.jpg', minutesAgo: 300 },
  { key: 'cikk', author: 'tothemese', type: 'TEXT', text: 'Elfogadták az első cikkemet! Hihetetlen érzés.', minutesAgo: 30 },
  { key: 'turazas', author: 'horvathbence', type: 'IMAGE', text: 'Kilátás a Pannonhalmi dombokról', image: 'hegyek.jpg', minutesAgo: 700 },
  { key: 'lecso', author: 'vargalili', type: 'TEXT', text: 'A lecsó titka: nem szabad sajnálni a hagymát. Vita?', minutesAgo: 240 },
];

// [szerző, post kulcs, szöveg, minutesAgo]
const comments = [
  ['kissanna', 'balaton', 'Gyönyörű! Melyik parton voltál?', 590],
  ['nagyp', 'balaton', 'Balatonfüred, a mólóról.', 585],
  ['vargalili', 'balaton', 'Ezért érdemes korán kelni. ☀️', 500],
  ['nagyp', 'futas', 'Én jövök, de csak 5 km-t!', 550],
  ['tothemese', 'tarsas', 'Cascadia, egyértelműen.', 100],
  ['szabozoli', 'release', 'Szép munka! Indexek rendben?', 400],
  ['nagyp', 'release', '(authorId, createdAt, id) – minden a helyén.', 395],
  ['kissanna', 'cikk', 'Gratulálok!! 🎉', 20],
  ['nagyp', 'lecso', 'És a kolbász? 😄', 200],
];

// [repostoló, post kulcs, minutesAgo] – csak követett usertől!
const reposts = [
  ['kissanna', 'balaton', 59],
  ['szabozoli', 'release', 410],
  ['vargalili', 'napraforgo', 280],
  ['tothemese', 'tarsas', 90],
  ['nagyp', 'kosar', 60],
  ['horvathbence', 'release', 380],
];

module.exports = { PASSWORD, users, follows, posts, comments, reposts };
