# 13 — Mongoose major verzija i tehnologije

## Pregled

Posle plana (feature 12 je bio poslednji iz plana). Prelazak sa Mongoose 6 na aktuelnu major verziju, da bi se zatvorio Critical advisory za MongoDB driver, i podsetnik za nove tehnologije na početnoj.

## Zahtevi

- **Mongoose na aktuelnu major verziju** (odluka vlasnika 10.12.2026., iz 12): `mongoose` 6.13.14 → najnovija 9.x (10.12.2026. to je 9.13.4, sa `mongodb` ~7.9 i `node >= 20.19.0`; Vercel je na Node 24). Cilj je da `npm audit --omit=dev` više ne prijavljuje GHSA-qmhq-mh7j-xr7c („MongoDB Node.js driver SRV validation can redirect database traffic outside the expected domain", `mongodb >=3.3.3 <7.8.0`, Critical).
  - Pre izmene pročitati zvanične vodiče za prelazak na Mongoose 7, 8 i 9 (Context7 / mongoosejs.com) i za MongoDB Node.js driver 5, 6 i 7, pa vlasniku navesti šta od toga pogađa projekat. Ako nešto menja ponašanje → pitati.
  - Proveriti sva mesta koja koriste Mongoose: `src/utils/db.js` (`mongoose.set("strictQuery", true)`, `mongoose.connect`, keš konekcije), `src/models/Post.js` i `User.js` (`mongoose.models.X || mongoose.model(...)`), `src/utils/postsData.js`, `src/app/sitemap.js`, `src/app/api/posts/route.js`, `src/app/api/posts/[slug]/route.js` (`findOne`, `findOneAndUpdate`, `updateOne`, `deleteOne`, `select`, `lean`), `src/app/api/auth/register/route.js` (`save`, greška 11000 za duplikat), `src/utils/authOptions.js` i skripte u `scripts/` (`lib/db-connection.mjs`, `backup-db.mjs`, `restore-db.mjs`, `db-info.mjs`, migracije).
  - Komentar u `src/utils/db.js` („the default of Mongoose 6, set explicitly so it does not warn about the change in Mongoose 7") posle prelaska možda više nije tačan → pitati vlasnika pre izmene.
  - Bez `npm audit fix --force`; tačna verzija u `package.json`.
- **Podsetnik za tehnologije** (odluka vlasnika 10.12.2026., iz 12): na početku feature-a podsetiti vlasnika da doda još tehnologija na početnu. Vlasnik ih piše u chat-u ili ih sam dodaje u `src/utils/allData/technologies.js`. Posle 12, `Technologies.jsx` je serverski i šalje sve tehnologije iz `technologiesTextBig`; prvih `technologiesText.length` je vidljivo pre „Show more", pa nova tehnologija ide u `technologiesTextBig`, a u obe liste samo ako treba da bude vidljiva pre klika (na istom mestu u obe). Ikonice su iz `react-icons`; pre dodavanja proveriti da ikonica postoji u instaliranoj verziji.
- Pre početka proći kroz History i proveriti stanje; ništa van ove liste bez pitanja.

## Napomene

- Posle 12: `mongoose@6.13.14` zatvara tri advisory-ja za sam Mongoose (GHSA-rxm2-55pg-68q6, GHSA-25v4-hrwm-qj9f, GHSA-5554-xpxf-j3jr). Ostaje samo advisory za driver, koji Mongoose 6 donosi kao `mongodb@4.17.2`.
- Atlas M0 cluster: proveriti da li je verzija MongoDB servera podržana novim driver-om (Atlas UI → cluster → verzija).
- Baza se ovim ne migrira; ako vodič traži izmenu postojećih dokumenata → backup produkcije, proba na dev bazi, pa produkcija uz odobrenje vlasnika.

## Testiranje

1. `npm audit --omit=dev` pre i posle; brojevi u Notes i History
2. Ručno lokalno, na dev bazi: blog lista i post, nepostojeći post, mapa sajta, login obe vrste, registracija (i zauzet email/ime), dashboard: pravljenje, izmena, brisanje, odobravanje (admin), lista na čekanju
3. Skripte: `npm run db:info`, `npm run db:backup` (dev), `npm run db:restore` bez `--apply` (samo plan)
4. Vitest za nove funkcije sa logikom; postojeći testovi za `db.js` i `postsData.js` prolaze
5. `npm run lint`, `npm run test`, `npm run build`, `npm run sass:check`, `npm run check:ssr` prolaze

## Reference

- @context/project-overview.md
- @context/current-feature.md (History)
- @context/features/03-patch-verzije-done.md
- @context/features/10-podaci-i-performanse-bloga-done.md
