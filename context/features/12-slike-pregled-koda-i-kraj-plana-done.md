# 12 — Slike, pregled koda i kraj plana

## Pregled

Faza 4, fajl 6/6 — kraj plana. Slike u `public` dobijaju imena bez razmaka, `Image` dobija placeholder dok se slika ne učita, pregleda se zakomentarisan kod, `Line` i deo `Technologies` postaju serverski i radi se zbirna provera celog plana.

## Zahtevi

- Sve slike iz foldera `public` i svih njegovih podfoldera treba promeniti imena da ima svuda crtica u nazivu umesto space, npr umesto `public/homePage/about/Miroslav Jovic Frontend Developer.webp` da bude `public/homePage/about/Miroslav-Jovic-Frontend-Developer.webp` a onda svuda gde se korsite te slike u nekim importima promeniti u fajlovima da bi bile ispravne putanje
- Razmotriti da li na slike, dakle ove `Image` tagove koji se svuda koriste, da li može da se stavi neki kao mini loader dok se slika ne pojavi, pogotovu ove za blog što dolaze iz baze, a i ove što se pojavljuju na portoflio stranicama, jer se desi da se prikaže text a slike npr pola sekunde kasnije i vidi se prazan deo gde bi išle slike, Ne mora ni loader, može onaj neki kao blur slike ili tako nešto što nije opterećenje, a opet lepo izgleda da ne bude prazno tih pola sekunde bez slika
- Proći sve delove gde su zakomentarisani neki delovi koda i predočiti da programer odluči da li će ih obrisati. Ti ne brišeš, već samo pokažeš gde je i kratko napišeš o čemu se radi, ali ne brišeš ništa od komentara. Ne prikazivati informativne komentare koji se nalaze na početku fajlova koji govore o kojim importima je reč, npr `// react/next stuff` pa npr `// components`, znači te takve preskoči, to se sigurno ne briše. Ako za neki nisi siguran, pitaj
- **`Line.jsx` kao server komponenta** (odluka vlasnika 29.11.2026., iz 07; premešteno iz 11 odlukom vlasnika 02.12.2026.): posle 07 temu rešava CSS, pa `Line` više nema hook-ove ni event handler-e, a i dalje ima `"use client"`. Ukloniti `"use client"`. `Line` uvozi `Technologies.jsx`, koji je klijentski (`useState` za „Show more/less"), pa bi `Line` i dalje bio deo klijentskog koda; da bi bio serverski, potrebno je izdvojiti klijentski deo `Technologies`-a ili `Line` proslediti kao `children`/prop iz serverskog roditelja. Radi se zajedno sa podsetnikom za `Technologies.jsx` i `technologies.js` (poslednja stavka), jer su to isti fajlovi i isti posao. Taj deo pitati vlasnika pre izmene. Izgled ostaje isti, a `npm run check:ssr` prolazi.
- Pre početka proći kroz audit iz History-ja i proveriti šta je već rešeno u ranijim feature-ima; ništa van ove liste bez pitanja.
- Podseti programera na kraju svega za fajlove `src\components\PageComponents\homePage\technologies\Technologies.jsx` i `src\utils\allData\technologies.js`. Ima dve stvari. Prva, programer želi da doda još neke tehnologije na spisak, to će uraditi uz konsultaciju sa tobom, dogovorite se u chatu, kada ga podsetiš, napisaće ti neke tehnologije, možda će on sam menjati te fajlove kada bude to radio. Drugo, za fajl `Technologies.jsx` videti da li može nešto da se napravi da bar neki deo bude serverski zbog SEO.

## Napomene

- Radi se posle 10 i 11: ako se blur za slike iz baze pravi na serveru, ide kroz funkcije za podatke iz 10, a `SlugCard` je posle 11 u `src/components/UIComponents/Cards/`.
- Slike postova ostaju base64 u bazi (odluka vlasnika).

## Testiranje

1. U `public` i svim podfolderima nijedan fajl nema razmak u imenu (npr. `find public -name "* *"` ne ispisuje ništa)
2. Nijedna slika ne vraća 404: početna, portfolio stranice, `/blog`, `/blog/<slug>` i dashboard otvoreni u browser-u, DevTools → Network sa filterom Img
3. Vitest za nove funkcije sa logikom
4. `npm run lint`, `npm run test`, `npm run build`, `npm run sass:check`, `npm run check:ssr` prolaze

## DoD plana (zbirna provera)

- [ ] Nijedna izmena podataka preko API-ja bez sesije i provere vlasnika ili admina
- [ ] Next 16; `npm audit --omit=dev` bez Critical i High za `next`
- [ ] Odobravanje i izmena rade; regruter može da prođe ceo krug bez vlasnika
- [ ] Server šalje HTML sa sadržajem; tema bez bljeska prati OS
- [ ] Metadata, OG slika, ikonice i fontovi sređeni
- [ ] Testovi, lint i build zeleni

## Reference

- @context/project-overview.md
- @context/current-feature.md (History — audit od 04.11.2026.)
