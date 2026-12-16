Cheerip
Egyszerű Twitter-klón (mikroblog). Node.js + Express backend, Sequelize ORM, MySQL adatbázis, JWT bejelentkezés, EJS frontend.

Indítás
npm i
cp .env.example .env     # adatbázis adatok és JWT_SECRET beállítása
npm run db:reset         # táblák létrehozása + tesztadatok
npm run dev              # http://localhost:3000

**Teszt felhasználó: nagyp@cheerip.test / Jelszo123!**

Funkciók:
szöveges és képes postok írása, szerkesztése, törlése
főoldal: bejelentkezve a saját és a követett userek postjai, vendégként az összes post
kommentek, repost, követés
adatlap, ismerőskeresés, profil szerkesztése
regisztráció és belépés

Felépítés
Rétegzett architektúra: route → controller → service → repository → model és config...

src/
  routes/        		végpontok
  controllers/   	kérések kezelése
  services/      		üzleti logika
  repositories/ 	adatbázis-lekérdezések
  models/        	Sequelize modellek
  middlewares/   	JWT, validáció, képfeltöltés, hibakezelés
  views/         		EJS oldalak
public/          		CSS és kliens oldali JS
uploads/         	feltöltött képek

Főbb végpontok
Metódus		Útvonal				Leírás
POST	/api/auth/register			regisztráció
POST	/api/auth/login			belépés
GET		/api/feed				főoldal
POST	/api/posts				új post
PUT		/api/posts/:id				post szerkesztése
DELETE	/api/posts/:id				post törlése
POST	/api/posts/:id/comments	komment írása
POST	/api/posts/:id/repost		repost
POST	/api/users/:id/follow		követés
GET		/api/users/:username		adatlap
GET		/api/users/search			ismerőskeresés


A védett végpontokhoz a tokent az Authorization: Bearer <token></token> fejlécben kell küldeni.
