# 14 — Završni audit

## Pregled

Posle plana i feature-a 13. Ovo je završni audit celog projekta, po uzoru na prvi audit od 04.11.2026. Dokumentacija se poredi sa stvarnim stanjem, a pregledaju se kod, zavisnosti, build i živi sajt.

Ovaj feature samo čita i proverava. Ne menja kod, dokumentaciju (osim `current-feature.md`), pakete ni bazu. Nalazi idu vlasniku kao numerisana lista, a vlasnik bira šta se radi. Ono što izabere radi se u posebnim feature/fix fajlovima.

## Zahtevi

1. **Preduslov**: vlasnik spoji `develop` u `master`, pa je feature 13 (Mongoose 9) na produkciji, i javi kad je deploy gotov.
2. **Dokumentacija i stvarno stanje**: uporediti `project-overview.md`, `coding-standards.md`, `bitne-stvari.md`, `ai-interaction.md`, `AGENTS.md`, `README.md` i `.env.example` sa kodom, `package.json` i skriptama. Za svako netačno mesto navesti šta piše, kakvo je stvarno stanje i predlog novog teksta. Unapred uočeno:
   1. struktura foldera navodi `src/context/ThemeContext.js`, koji je obrisan u 07;
   2. `api/posts/[slug]/` je opisan kao „kasnije izmena i odobravanje", a to je urađeno u 05 i 06;
   3. `coding-standards.md` navodi `src/app/dashboard/page.jsx` sa 481 linijom, a dashboard je isečen u 06;
   4. poglavlje 13 opisuje upozorenje na Vercel-u za tri tajne, a to je rešeno u 02.
3. **Kod**:
   1. bezbednost: svaki Route Handler (sesija, pravila pristupa, whitelist polja, validacija, statusi, da li klijent ikad dobija sirov `error.message`), `authOptions.js`, da li je išta osetljivo pod `NEXT_PUBLIC_`, security header-i;
   2. pravila projekta: podela na serverske i klijentske komponente, `'use client'` samo gde mora, `next/image` (`sizes`, `preload`), `next/link`, inline stilovi, boje preko CSS varijabli, komponente do 200 linija, nekorišćeni importi i promenljive;
   3. nekorišćeno: fajlovi, komponente, stilovi i klase, slike u `public/`, npm skripte, env ključevi, paketi u `package.json`. Zakomentarisani kod se ne prijavljuje ponovo, jer je vlasnik o njemu odlučio u 12;
   4. testovi: koja logika u `src/utils/` i `scripts/` nije pokrivena;
   5. Next 16: deprecation upozorenja (u build-u i u `node_modules/next/dist/docs/`).
4. **Zavisnosti**: `npm audit`, `npm audit --omit=dev`, `npm outdated`, podeljeno na patch, minor i major. Proveriti i da li su ESLint dodaci objavili podršku za ESLint 10 (tri upozorenja pri instalaciji iz 04) i da li je `engines`/Node verzija usklađena sa README-om i Vercel-om.
5. **Build i provere**: `npm run lint`, `npm run test`, `npm run format:check`, `npm run sass:check`, `npm run build` (upozorenja, veličine ruta) i `npm run check:ssr`.
6. **Baza**, samo čitanje: `npm run db:info` na dev bazi, da li indeksi odgovaraju modelima i koliko je zauzeto od 512 MB. Produkciona baza se čita samo uz odobrenje vlasnika u toj sesiji.
7. **Živi sajt**, posle tačke 1: sve javne stranice i njihovi statusi, nepostojeća adresa (404), nepostojeći post, redirect-i starih slug-ova, `sitemap.xml`, `robots.txt`, OG slika i metadata, API bez prijave (401) i response header-i.
8. **Otvorene stavke iz ranijih feature-a**: proći kroz History i Notes i proveriti da li je zatvoreno sve što je zapisano „za kasnije". Poznato, sa provere živog sajta posle spajanja 13 (16.12.2026.):
   1. nepostojeći post vraća status 200 (od 10, čeka odluku vlasnika). Uzrok: `loading.jsx` u `src/app/` i `src/app/blog/` pokreću streaming, pa je status 200 već poslat pre `notFound()`. Next dodaje `<meta name="robots" content="noindex">` (provereno na živom sajtu). Opcije: ostaviti, Proxy koji pre prikaza proverava post, ili ukloniti spinner iznad posta;
   2. `/dashboard` bez prijave vraća 200: preusmeravanje na login radi tek u browser-u (`useSession` u `DashboardClient.jsx`). API bez prijave vraća 401, pa podaci ne cure. Predlog: preusmeravanje na serveru u `page.jsx`, kao na stranici za prijavu; preusmeravanje u browser-u ostaje za istek sesije;
   3. `/blog` na produkciji: oko 1,5–1,8 s u tri uzastopna merenja (ostale stranice 0,2–0,6 s), pa uzrok nije samo hladan start. Verovatan uzrok su base64 slike svih kartica ugrađene u HTML (oko 6 MB u 10). Izmeriti veličinu HTML-a i vreme. Vlasnik ne želi da se slike premeštaju iz baze; razmatraju se manje slike za kartice (odluka posle audita). Vlasnik objavljuje malo postova (otprilike jedan na tri meseca), pa ih neće biti mnogo:
      1. **opcija 2, vlasniku draža**: API ruta (npr. `/api/posts/[slug]/image`) vraća sliku iz baze kao pravu sliku, a kartica je prosleđuje `next/image`-u, koji pravi manju verziju i čuva je u cache-u (`images.localPatterns` u `next.config.js`, `?v=<datum izmene>` u adresi da izmena slike ne ostane u cache-u). HTML sadrži samo adrese slika. Bez migracije, bez izmene šeme, bez novog paketa. Pre odluke proveriti limite Vercel-a za optimizaciju slika na besplatnom planu;
      2. **opcija 1, podsetnik ako se vlasnik nekad predomisli**: pri pravljenju i izmeni posta server pravi i umanjenu kopiju prve slike (npr. širine oko 400 px, webp) u novom polju (npr. `thumbnail`); lista bloga i javni API čitaju `thumbnail`, a bez njega staru sliku. Traži izmenu šeme, migraciju postojećih postova (backup produkcije, dev, produkcija uz odobrenje) i verovatno biblioteku za umanjivanje slika na serveru (proveriti šta već dolazi uz Next).

## Ishod

1. Nalazi idu u Notes u `current-feature.md`, numerisani i grupisani po oblastima iz Zahteva. Za svaki nalaz: Severity (Critical / High / Medium / Low / Info), gde je, šta je problem i predlog rešenja.
2. Vlasnik za svaki nalaz odlučuje: popravlja se (nov feature ili fix fajl), ostaje kakav jeste ili se samo zapisuje.
3. Ako vlasnik želi da se dokumentacija ispravi odmah, u ovom feature-u, prvo se pita.
4. Nalaz sa Severity Critical se javlja vlasniku odmah, ne tek na kraju audita.

## Napomene

1. Bez `npm audit fix`, bez instalacije i bez podizanja paketa.
2. Bez upisa u bilo koju bazu.
3. Grana `feature/zavrsni-audit`; menja se samo dokumentacija.
4. Vitest u ovom okruženju pada sa „Cannot read properties of undefined (reading 'config')" kad je cwd `d:\`; iz `D:\` prolazi (okruženje, ne kod).

## Testiranje

1. Sve komande iz tačaka 4, 5 i 6 su pokrenute, a rezultati (brojevi, upozorenja) su u Notes.
2. Živi sajt je proveren posle spajanja 13 u `master`.
3. Svaki nalaz ima mesto u kodu ili dokumentaciji i Severity.

## Reference

- @context/project-overview.md
- @context/coding-standards.md
- @context/current-feature.md (History)
- @context/features/13-mongoose-major-i-tehnologije-done.md

## Nalazi (16.12.2026.)

Kopija iz Notes u `current-feature.md` (feature 14), da ostane i posle učitavanja sledećeg feature-a. Popravke: 15 (nalazi 1, 2, 4, 5, 19), 16 (7, 8, 9), 17 (3, 10, 11, 12, 15, 17); dokumentacija (20–24) ispravljena u 14.

- Provere (16.12.2026., grana `feature/zavrsni-audit`, Node 24.11.1, npm 11.6.2):
  1. `npm audit` i `npm audit --omit=dev`: 0 vulnerabilities
  2. `npm run lint` (oko 25 s), 167 testova u 18 fajlova, `format:check`, `sass:check` (31 par), `build` (Next 16.4.6, Turbopack, 23 stranice, bez ijednog upozorenja) i `check:ssr` prolaze
  3. dev baza (`db:info` i čitanje indeksa): 20 postova, 6 korisnika, 7,8 MB podataka, 12,1 MB storage. Indeksi odgovaraju modelima: `posts` → `slug` unique, `ownerId`; `users` → `name` unique, `email` unique. Prva slika posta prosečno 211 KB (najviše 1,26 MB), obe slike prosečno 396 KB po postu (kao base64 tekst). Produkciona baza nije čitana (traži odobrenje vlasnika)
  4. živi sajt, dodatno: `/blog` 2.133.090 B HTML-a (1.533.885 B sa gzip-om), TTFB oko 0,44 s, ukupno 1,7–2,1 s, a posle pauze 6,6 s (TTFB 2,6 s); `/api/posts` 1.020.569 B; početna 42 KB sa gzip-om, 0,3 s. `x-vercel-id: fra1::iad1` (funkcije rade u US East). TCP konekcija ka cluster-u iz Srbije oko 40 ms
  5. Vercel Hobby, optimizacija slika (docs, 16.12.2026.): 5K transformacija, 300K cache read i 100K cache write mesečno (8 KB jedinice). Preko limita nove slike dobijaju 402, a već optimizovane rade dalje. Deploy ne poništava cache. GIF se ne optimizuje
- Nalazi audita (16.12.2026.), po oblastima:
  - **A. Bezbednost i podaci**
    1. **Medium** — nema ograničenja broja postova po nalogu, a registracija je otvorena. Jedan post može imati oko 2,8 MB (dve slike po 1 MB kao base64), a M0 cluster od 512 MB dele produkcija i dev. Jedan nalog sa oko 180 postova na čekanju može da popuni cluster, a tada ni vlasnik ne može da upisuje (ponašanje M0 posle limita potvrditi u Atlas docs pri popravci). Gde: `POST /api/posts`, `api/auth/register`. Predlog: limit postova na čekanju po nalogu ne-admina (npr. 3), sa porukom koju vlasnik odobri
    2. **Low** — nema security header-a osim HSTS-a (dolazi od Vercel-a): nema `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`/`frame-ancestors`, `Permissions-Policy`. Gde: `next.config.js` (nema `headers()`). Predlog: osnovni header-i u `headers()`; CSP posebno i oprezno (EmailJS, inline skripta `next-themes`)
    3. **Low** — email se ne normalizuje: registracija čuva email kako je upisan (samo `trim`), a login traži tačno isti string, bez `trim`-a. Isti email sa drugačijim velikim slovima je drugi nalog, a prijava ne uspeva ako se slova razlikuju. Gde: `api/auth/register/route.js`, `authOptions.js`. Predlog: `trim` + mala slova na oba mesta, uz prethodnu proveru duplikata u bazama
    4. **Low** — `/dashboard` bez prijave vraća 200, a na login se prelazi tek u browser-u (`DashboardClient.jsx`). Podaci ne cure (API vraća 401). Predlog: `redirect` na serveru u `page.jsx`, kao na stranici za prijavu
    5. **Low** — `GET /api/posts` i `GET /api/posts/[slug]` vraćaju `content-type: text/plain` (`new NextResponse(JSON.stringify(...))`, `route.js:46`, `[slug]/route.js:32`). Predlog: `NextResponse.json`
    6. **Info** — login nema ograničenje broja pokušaja; bcrypt usporava pogađanje. Predlog: ostaviti
  - **B. Performanse**
    7. **Medium** — `/blog` šalje 2,1 MB HTML-a, jer su base64 slike svih kartica u stranici; server odgovara za oko 0,44 s, a ostatak je prenos. Predlog: opcija 2 iz feature fajla 14 (tačka 8.3); po limitima iz Provere 5 staje u Hobby plan. GIF se tada ne umanjuje
    8. **Medium** — Vercel funkcije rade u `iad1` (US East), a cluster je po odzivu verovatno u Evropi, pa svaki upit ka bazi prelazi Atlantik. Predlog: vlasnik u Atlas UI proveri region cluster-a; ako je Evropa, na Vercel-u podesiti Function Region na najbliži (npr. `fra1`), bez izmene koda
    9. **Low** — nepostojeći post vraća 200 sa `noindex` (zbog `loading.jsx`). Predlog: ostaviti (detalji u feature fajlu 14, tačka 8.1)
  - **C. Pravila projekta**
    10. **Low** — `src/app/not-found.js` je ceo `'use client'` zbog brojača i preusmeravanja posle 60 s; tekst i slika mogu biti serverski, a brojač u posebnoj klijentskoj komponenti. Uvozi i `./globals.css`, koji je već u root layout-u. Izmena pomera kod uz komentar „// Time in seconds" → pitati
    11. **Low** — `portfolio/[category]/JustLinks.jsx` je klijentski samo zbog `usePathname`, a kategorija je već u `params` stranice. Predlog: prop iz stranice, komponenta serverska
    12. **Low** — preko 200 linija: `PostForm.jsx` (220), `Navbar.jsx` (214)
    13. **Info** — postojeći inline stilovi: `contact/`, `privacy/` i `terms/loading.jsx` (i umesto `Spinner`-a imaju običan tekst), `LoginClient.jsx:35`, `DashboardClient.jsx:61`, `OwnPosts.jsx:24`, `ScrollButton.jsx:35`. Ostaju dok ih feature ne traži
    14. **Info** — `ClickButton.jsx` ima `'use client'` bez hook-ova; bezopasno
  - **D. Nekorišćeno**
    15. **Info** — 6 fajlova u `public/` bez ijedne reference u kodu: `favico-logo-96-…ico`, `hero.svg`, `homePage/about/dark-…webp`, `logo-96-…png`, `small-logo-…-48.png`, `small-logo-….png`. U 12 su ostavljeni; mogu da se obrišu ako ih ne koristi nijedan drugi sajt
    16. **Info** — sve komponente, `utils` fajlovi i paketi iz `dependencies` se koriste; env ključevi iz koda su svi u `.env.example`
  - **E. Zavisnosti**
    17. **Low** — novije verzije: patch/minor `next` i `eslint-config-next` 16.5.2 (sada 16.4.6), `mongoose` 9.13.6 (9.13.4), `eslint` 10.17.0, `eslint-config-prettier` 10.2.0, `prettier` 3.10.3, `sass` 1.109.0, `vitest` 5.1.2; major `@emailjs/browser` 5.0.3 (4.4.1), `bcryptjs` 3.0.3 (2.4.3). Predlog: poseban feature za patch/minor sa čitanjem release notes; major odvojeno, samo ako ima razloga
    18. **Info** — `eslint-plugin-react`, `eslint-plugin-jsx-a11y` i `eslint-plugin-import` (iz `eslint-config-next`) i dalje ne navode ESLint 10 u `peerDependencies`; `react-hooks` navodi. Lint radi
    19. **Low** — `package.json` nema `engines`, a README traži Node 20.19+. Predlog: `"engines": { "node": ">=20.19.0" }`
  - **F. Dokumentacija i stvarno stanje**
    20. **Low** — `project-overview.md`: (1) §5 navodi `src/context/ThemeContext.js` (obrisan u 07); (2) §5 `api/posts/[slug]/` „kasnije izmena i odobravanje" (urađeno); (3) §5 `PageComponents` ne pominje `dashboard/`; (4) §3 nema `next-themes` (tema); (5) §8 „ime potvrđuje `db:info` u feature-u 01, komentari u modelima pominju `jovicData`" → baze su `jovicData` i `jovicData-dev`; (6) §13 opisuje početno stanje (8 ključeva, upozorenje na Vercel-u, „tačna imena potvrđuje vlasnik u 00"), a sve je rešeno u 00–02
    21. **Low** — `coding-standards.md`: `dashboard/page.jsx` „481 linija" (isečen u 06); stranice „se u feature-u 02 prebacuju" i „`TabTitle` se uklanja u feature-u 02" (urađeno)
    22. **Low** — `AGENTS.md`: Lint „radi od feature-a 04; do tada `next lint` nema konfiguraciju" (zastarelo); u Commands nedostaju `npm run icons` i `db:migrate-02/05` (README ih ima)
    23. **Low** — `README.md`: „Auth and post ownership" i „Post approval" ne pominju izmenu posta (samo vlasnik, ponovno odobrenje za ne-admina); u „Authentication" nema prijave email-om i lozinkom; link za NextAuth vodi na authjs.dev (v5), a projekat koristi v4 (next-auth.js.org)
    24. **Info** — `bitne-stvari.md`: „`TabTitle` se briše", „`robots` blok se briše", „CORS header-i se uklanjaju" napisani su kao buduće radnje, a urađeni su. `.env.example` je usklađen sa kodom
  - **G. Otvorene stavke iz History-ja**
    25. **Info** — sve što je zapisano „za kasnije" je zatvoreno (glatko skrolovanje, poruke ispod formi, premeštanje `SlugCard`-a, serverske komponente početne, Preview i produkcioni postovi), osim nepostojećeg posta (nalaz 9). Nepotvrđeno: ponovna provera slike za deljenje na LinkedIn-u posle 11 (vlasnik)
