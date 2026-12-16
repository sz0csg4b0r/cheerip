'use strict';

/** Törzslisták: városok, iskolák, cégek, érdeklődési körök. */

const cities = [
  'Budapest', 'Debrecen', 'Szeged', 'Miskolc', 'Pécs', 'Győr', 'Nyíregyháza',
  'Kecskemét', 'Székesfehérvár', 'Szombathely', 'Eger', 'Veszprém', 'Sopron',
  'Siófok', 'Zalaegerszeg', 'Kaposvár', 'Szolnok', 'Tatabánya', 'Békéscsaba', 'Vác',
];

// [név, város neve]
const schools = [
  ['Budapesti Műszaki és Gazdaságtudományi Egyetem', 'Budapest'],
  ['Eötvös Loránd Tudományegyetem', 'Budapest'],
  ['Corvinus Egyetem', 'Budapest'],
  ['Fazekas Mihály Gimnázium', 'Budapest'],
  ['Debreceni Egyetem', 'Debrecen'],
  ['Debreceni Református Kollégium Gimnáziuma', 'Debrecen'],
  ['Szegedi Tudományegyetem', 'Szeged'],
  ['Radnóti Miklós Kísérleti Gimnázium', 'Szeged'],
  ['Pécsi Tudományegyetem', 'Pécs'],
  ['Széchenyi István Egyetem', 'Győr'],
  ['Miskolci Egyetem', 'Miskolc'],
  ['Eszterházy Károly Katolikus Egyetem', 'Eger'],
  ['Pannon Egyetem', 'Veszprém'],
  ['Petőfi Sándor Általános Iskola', 'Siófok'],
];

const companies = [
  'OTP Bank', 'MOL Group', 'Magyar Telekom', 'Richter Gedeon', 'Audi Hungaria',
  'Mercedes-Benz Manufacturing Hungary', 'EPAM Systems', 'LogMeIn', 'Prezi',
  'Ericsson Magyarország', 'Nokia Solutions and Networks', 'Wizz Air', 'Bosch',
  'Morgan Stanley Budapest', 'Cubix Institute of Technology',
];

const interests = [
  'Programozás', 'Futás', 'Kerékpározás', 'Túrázás', 'Fotózás', 'Főzés',
  'Zene', 'Gitár', 'Olvasás', 'Társasjátékok', 'Úszás', 'Kosárlabda',
  'Foci', 'Utazás', 'Kertészkedés', 'Film', 'Jóga', 'Sakk', 'Vitorlázás', 'Borászat',
];

module.exports = { cities, schools, companies, interests };
