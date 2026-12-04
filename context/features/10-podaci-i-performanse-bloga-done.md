# 10 — Podaci i performanse bloga

## Pregled

Faza 4, fajl 4/6. Blog stranice čitaju bazu direktno umesto preko HTTP-a ka sopstvenom API-ju, lista bloga ne vuče ceo sadržaj i drugu sliku svakog posta, a Mongo konekcija se kešira.

## Zahtevi

- **Funkcije za podatke** u `src/utils/` (npr. `postsData.js`), zajedničke za API rute i server stranice: lista odobrenih, jedan post po slug-u, moji postovi, postovi na čekanju. API rute postaju tanki omotači oko njih.
- **Server stranice bez HTTP-a**: `src/app/blog/page.jsx` i `src/app/blog/[slug]/page.jsx` pozivaju te funkcije direktno. Dashboard (client) i dalje ide preko API-ja. Ako `BASE_API_URL` / `NEXT_PUBLIC_NAME_OF_LINK` posle toga nigde ne treba → pitati vlasnika pre uklanjanja (i iz `.env.example`, uz podsetnik za Vercel).
- **Lista bloga — samo potrebna polja**: za `/blog` iz baze samo ono što kartica prikazuje (`_id`, `title`, `slug`, `image`, `description1`, `createdAt`), bez `content1/2`, `headline1/2`, `description2` i `imagesecond`.
- **Mongo konekcija**: `src/utils/db.js` kešira konekciju u globalnoj promenljivoj, da se na serverless-u ne otvara nova pri svakom pozivu. Modeli: `mongoose.models.Post || mongoose.model(...)` umesto `mongoose.models = {}` — uz te linije stoje komentari, pa pitati vlasnika pre izmene.
- Pre početka proći kroz audit iz History-ja i proveriti šta je već rešeno u ranijim feature-ima; ništa van ove liste bez pitanja.

## Napomene

- Slike postova ostaju base64 u bazi (odluka vlasnika); izbor polja samo smanjuje koliko se vuče za listu.
- Podsetnik iz 08 je urađen 01.12.2026., posle feature-a 09: LinkedIn Post Inspector prikazuje ispravnu sliku, naslov i opis, a `sitemap.xml` je u Google Search Console prihvaćen (Success, 25 stranica).

## Testiranje

1. Veličina HTML-a za `/blog` pre i posle (npr. `curl -s -o /dev/null -w '%{size_download}\n' http://localhost:3000/blog`), upisana u History
2. Blog lista, post, dashboard (moji, na čekanju), pravljenje, izmena, odobravanje i brisanje rade kao pre
3. Vitest za nove funkcije sa logikom
4. `npm run lint`, `npm run test`, `npm run build`, `npm run sass:check`, `npm run check:ssr` prolaze

## Reference

- @context/project-overview.md
- @context/current-feature.md (History — audit od 04.11.2026.)
