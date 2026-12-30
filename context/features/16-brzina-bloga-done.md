# 16 — Brzina bloga

## Pregled

Druga popravka posle završnog audita (14). Blog stranica šalje oko 2,1 MB HTML-a, jer su base64 slike svih kartica ugrađene u stranicu, a Vercel funkcije rade u SAD, dok je baza verovatno u Evropi. Ovde se rešavaju oba problema, a vlasnik odlučuje i o statusu nepostojećeg posta, jer i on zavisi od načina učitavanja stranica bloga.

## Zahtevi

0. **Brzina učitavanja cele blog stranice**:
   1. stanje: Kada se uđe na blog stranicu treba joj dosta vremena da se prikaže. Bukvalno se loader previše vrti koliko joj treba vremena da se učita i prikaže
   2. šta razmotriti da se uradi: da li bi imalo smisla da se na primer uradi paginacija na stranici bloga? I da se prikaže samo prvih 9 ili čak samo 6 blogova po stranici? Toga trenutno nema i prikazuju se svi blogovi odjednom i samim tim se povlače sve slike odjednom iz baze koje su teške. Ideja bi bila da se posle paginacije povleče smao te slike koje su trenutno na stranici, a ako korisnik klikne na paginaciji sledeći deo, tek onda da povuče ostale slike.
   3. Predlog: Kada se razmotri ceo feature i razmotri ova opcija o paginaciji, predložiti programeru optimalno rešenje. Ne uvoditi sada paginaciju, već ako se saglasite, napravi feature 16-a-paginacija-bloga.md u kojem bi bilo to kako i šta da se promeni da se uvede paginacija. Obavezno voditi računa o tome da što više stvari, komponenti i stranica budu servrske koje mogu. Samo ono što mora klijentsko, vadi se u posebnu komponentu

1. **Region Vercel funkcija** (nalaz 8, Medium), bez izmene koda:
   1. stanje: odgovori imaju `x-vercel-id: fra1::iad1`, pa funkcije rade u `iad1` (US East). TCP konekcija ka cluster-u iz Srbije je oko 40 ms, pa je cluster verovatno u Evropi, i svaki upit ka bazi prelazi Atlantik;
   2. vlasnik u Atlas UI proveri region cluster-a `jovic-dev-cluster`. Claude Code daje korake klik po klik, posle provere aktuelnog izgleda u Atlas dokumentaciji;
   3. ako je cluster u Evropi: na Vercel-u podesiti Function Region na najbliži region (npr. `fra1` za Frankfurt). Koraci klik po klik, posle provere u Vercel dokumentaciji (i da li to Hobby plan dozvoljava). Podešavanje važi od sledećeg deploy-a;
   4. izmeriti pre i posle, na produkciji: TTFB i ukupno vreme za `/blog` i jedan post (3 merenja, posle jednog „buđenja").
2. **Slike kartica bloga, opcija 2** (nalaz 7, Medium; odluka vlasnika 16.12.2026.: slike ostaju u bazi):
   1. nova ruta, npr. `GET /api/posts/[slug]/image`: iz baze čita samo prvu sliku odobrenog posta i vraća je kao pravu sliku (`Content-Type` iz data URL-a, telo dekodovano iz base64). Neodobren ili nepostojeći post → 404. `Cache-Control` sa dugim trajanjem, jer adresa sadrži verziju;
   2. lista bloga (`getPublicPosts`, `BLOG_LIST_FIELDS` u `src/utils/postsData.js`) više ne čita `image`, nego `updatedAt`; kartica dobija adresu slike sa `?v=<updatedAt>`, da izmena slike ne ostane u cache-u (deploy ne poništava cache optimizovanih slika);
   3. kartica (`BlogsCard.jsx` → `ImageCard.jsx`) prosleđuje tu adresu `next/image`-u sa ispravnim `sizes`, da Next napravi manju verziju. U `next.config.js` dozvoliti putanju preko `images.localPatterns` (proveriti u docs Next 16 kako se dozvoljava query `?v=`). Siva pozadina sa talasom svetla iz feature-a 12 ostaje dok se slika ne učita;
   4. javni `GET /api/posts` danas vraća i `image` (oko 1 MB). Odluka vlasnika (vidi Otvoreno);
   5. izmeriti pre i posle: veličina HTML-a `/blog` (sada 2.133.090 B, 1.533.885 B sa gzip-om) i vreme.
3. **Nepostojeći post** (nalaz 9, Low), samo odluka vlasnika, vidi Otvoreno.

## Otvoreno za potvrdu na startu

1. **Nepostojeći post**: na primer `https://miroslavjovic.com/blog/nepostojeci-post-xyz`, odnosno bilo koja adresa `/blog/<slug>` za slug koji nije u bazi ili nije odobren. Posetilac vidi ispravnu stranicu za nepostojeću adresu, ali je status 200 umesto 404. Uzrok: `src/app/loading.jsx` i `src/app/blog/loading.jsx` prvo pošalju spinner, a sa njim i status 200, pre nego što se post potraži u bazi; po dokumentaciji Next 16 status se posle toga ne može promeniti. Next sam dodaje `<meta name="robots" content="noindex">` (provereno na živom sajtu), pa Google tu adresu ne indeksira. Opcije:
   1. ostaviti kako jeste (preporuka);
   2. Proxy koji pre prikaza proveri da li post postoji (jedan upit više ka bazi pri svakom otvaranju posta);
   3. ukloniti spinner iznad posta (menja ono što posetilac vidi dok se post učitava).
2. **Javni `GET /api/posts`**: da li i on prestaje da vraća `image` i umesto nje vraća adresu slike, kao lista bloga (u feature-u 10 je odlučeno da API vraća isto što i lista)?
3. **Dashboard**: kartice u dashboard-u (`OwnPosts.jsx`, `PendingPostCard.jsx`) dobijaju cele postove, jer ih koristi forma za izmenu i pregled celog posta. Predlog: ne dirati u ovom feature-u.
4. Ako je cluster ipak u SAD, zahtev 1 otpada (samo se zapiše).

## Napomene

1. Opcija 1 (umanjena kopija `thumbnail` u bazi) ostaje kao podsetnik u feature fajlu 14 (tačka 8.3) i u `bitne-stvari.md`; ne radi se ovde.
2. Vercel Hobby, optimizacija slika (docs, 16.12.2026.): 5K transformacija, 300K cache read i 100K cache write mesečno (8 KB jedinice). Preko limita nove slike dobijaju 402, a već optimizovane rade dalje. GIF se ne optimizuje (validacija posta dozvoljava GIF). Pre koda ponovo proveriti.
3. Pre koda pročitati aktuelnu dokumentaciju: `next/image` (`localPatterns`, `sizes`) i Route Handler-i u Next 16 (`node_modules/next/dist/docs/`).
4. Šema baze se ne menja i nema migracije.
5. Nalazi su u feature fajlu 14 (poglavlje Nalazi), brojevi 7, 8 i 9.

## Testiranje

1. Vitest za novu logiku: čitanje data URL-a (tip i telo), adresa slike sa verzijom, polja liste bloga.
2. Ručno na dev bazi: blog lista sa slikama u oba moda teme, siva pozadina pre učitavanja, izmena slike posta → kartica pokazuje novu sliku, neodobren i nepostojeći post na adresi slike → 404.
3. Merenja pre i posle (region i slike), upisana u Notes.
4. `npm run lint`, `npm run test`, `npm run build`, `npm run check:ssr` prolaze; `npm run sass:check` ako se menjaju stilovi.

## Reference

- @context/project-overview.md
- @context/coding-standards.md
- @context/current-feature.md (History)
- @context/features/14-zavrsni-audit-done.md
- @context/features/10-podaci-i-performanse-bloga-done.md
