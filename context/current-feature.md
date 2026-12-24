# Current Feature: 14 — Završni audit

## Status

<!-- Not Started|In Progress|Completed -->

Completed

## Goals

<!-- Goals & requirements -->

- **Završni audit celog projekta**, po uzoru na prvi audit (04.11.2026.): samo čitanje i provere. Ne menja se kod, dokumentacija (osim ovog fajla), paketi ni baza; ono što vlasnik izabere radi se u posebnim feature/fix fajlovima
- **Dokumentacija i stvarno stanje**: `project-overview.md`, `coding-standards.md`, `bitne-stvari.md`, `ai-interaction.md`, `AGENTS.md`, `README.md` i `.env.example` uporediti sa kodom, `package.json` i skriptama; za svako netačno mesto: šta piše, kakvo je stanje, predlog teksta. Unapred uočeno:
  1. struktura foldera navodi `src/context/ThemeContext.js` (obrisan u 07)
  2. `api/posts/[slug]/` opisan kao „kasnije izmena i odobravanje" (urađeno u 05 i 06)
  3. `coding-standards.md` navodi `src/app/dashboard/page.jsx` sa 481 linijom (isečen u 06)
  4. poglavlje 13 opisuje upozorenje na Vercel-u za tri tajne (rešeno u 02)
- **Kod**:
  1. bezbednost: svaki Route Handler (sesija, pravila pristupa, whitelist, validacija, statusi, sirov `error.message` ka klijentu), `authOptions.js`, `NEXT_PUBLIC_`, security header-i
  2. pravila projekta: serverske/klijentske komponente, `'use client'` samo gde mora, `next/image` (`sizes`, `preload`), `next/link`, inline stilovi, boje preko CSS varijabli, komponente do 200 linija, nekorišćeni importi i promenljive
  3. nekorišćeno: fajlovi, komponente, stilovi i klase, slike u `public/`, npm skripte, env ključevi, paketi. Zakomentarisani kod se ne prijavljuje ponovo (odluka vlasnika u 12)
  4. testovi: nepokrivena logika u `src/utils/` i `scripts/`
  5. Next 16: deprecation upozorenja (build i `node_modules/next/dist/docs/`)
- **Zavisnosti**: `npm audit`, `npm audit --omit=dev`, `npm outdated` (patch / minor / major); podrška ESLint dodataka za ESLint 10 (tri upozorenja iz 04); `engines`/Node verzija usklađena sa README-om i Vercel-om
- **Build i provere**: `npm run lint`, `npm run test`, `npm run format:check`, `npm run sass:check`, `npm run build` (upozorenja, veličine ruta), `npm run check:ssr`
- **Baza**, samo čitanje: `npm run db:info` na dev bazi, indeksi u odnosu na modele, zauzeće od 512 MB. Produkcija samo uz odobrenje vlasnika u sesiji
- **Živi sajt**: javne stranice i statusi, 404, nepostojeći post, redirect-i starih slug-ova, `sitemap.xml`, `robots.txt`, OG slika i metadata, API bez prijave (401), response header-i
- **Otvorene stavke iz ranijih feature-a**: History i Notes, sve što je zapisano „za kasnije". Poznato (detalji u feature fajlu 14, tačka 8):
  1. nepostojeći post vraća 200 (`loading.jsx` pokreće streaming pre `notFound()`; Next dodaje `noindex`)
  2. `/dashboard` bez prijave vraća 200 (preusmeravanje na login tek u browser-u; API vraća 401)
  3. `/blog` na produkciji ~1,5–1,8 s (verovatno base64 slike kartica u HTML-u); izmeriti veličinu i vreme
- **Ishod**: nalazi u Notes, numerisani i grupisani po oblastima, svaki sa Severity (Critical / High / Medium / Low / Info), mestom, problemom i predlogom. Vlasnik odlučuje za svaki: popravka (nov feature/fix fajl), ostaje, ili samo zapis. Ispravka dokumentacije u ovom feature-u samo uz pitanje. Critical se javlja odmah

## Notes

<!-- Any extra notes -->

- Posle plana i feature-a 13; spec: `context/features/14-zavrsni-audit.md`
- Preduslov ispunjen (16.12.2026.): vlasnik je spojio `develop` u `master` (`7d7de01`, PR #25), deploy na Vercel-u je gotov
- Provera živog sajta posle spajanja 13 (16.12.2026., spolja, samo čitanje):
  1. `www` → preusmerava na adresu bez `www`
  2. 200: `/`, `/blog`, `/portfolio` i tri kategorije, `/contact`, `/privacy`, `/terms`, `/dashboard`, `/dashboard/login`, `/dashboard/register`, `/sitemap.xml` (25 adresa), `/robots.txt` (zabranjuje samo `/api/`), `/opengraph-image`
  3. 404: nepostojeća adresa i `/portfolio/xyz`; nepostojeći post 200 sa `noindex` (i za Googlebot user-agent)
  4. `/api/posts`: 16 postova, polja `_id,title,description1,image,slug,createdAt`, bez `ownerId`; post `frontend-developer` i njegov API 200
  5. bez prijave `?pending=1`, `?mine=1`, `POST`, `PUT`, `PATCH`, `DELETE` → 401
  6. `/blog/frontend_developer` → 308 na `/blog/frontend-developer`
  7. početna sadrži Neon, MongoDB, Supabase, Prisma, PostgreSQL i Docker
  8. vreme: `/blog` 3,4 s prvi put, pa 1,5–1,8 s; ostale stranice 0,2–0,6 s
- Odluka vlasnika (16.12.2026.): slike ostaju u bazi; za kartice bloga draža je opcija 2 (API ruta + `next/image`), opcija 1 (`thumbnail` u bazi) ostaje kao podsetnik. Vlasnik objavljuje otprilike jedan post na tri meseca. Opisi u feature fajlu 14 (tačka 8.3) i u `bitne-stvari.md`
- Ograničenja: bez `npm audit fix`, bez instalacije i podizanja paketa, bez upisa u bilo koju bazu. Grana `feature/zavrsni-audit`; menja se samo dokumentacija
- Vitest u ovom okruženju pada sa „Cannot read properties of undefined (reading 'config')" kad je cwd `d:\` (malo slovo); iz `D:\` prolazi — okruženje, ne kod
- Testiranje:
  1. sve komande iz Zavisnosti, Build i provere i Baza su pokrenute, a rezultati (brojevi, upozorenja) su u Notes
  2. živi sajt proveren posle spajanja 13 u `master`
  3. svaki nalaz ima mesto u kodu ili dokumentaciji i Severity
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
- Odluke vlasnika posle nalaza (16.12.2026.):
  1. dokumentacija (nalazi 20–24) se ispravlja odmah, u ovom feature-u
  2. ostalo se ne popravlja u 14; za popravke su napravljeni feature fajlovi, redom: `15-zastita-i-serverske-sitnice.md` (nalazi 1, 2, 4, 5, 19), `16-brzina-bloga.md` (7, 8, 9), `17-email-paketi-i-pravila.md` (3, 10, 11, 12, 15, 17)
  3. odluke o nepostojećem postu (9) i o šest nekorišćenih slika (15) donose se kad dođu na red; tačne adrese i imena fajlova su u fajlovima 16 i 17
- Ispravljena dokumentacija (16.12.2026.):
  1. `project-overview.md`: §3 red za temu (`next-themes`); §5 bez `ThemeContext.js`, `[slug]` sa izmenom i odobravanjem, `PageComponents` sa dashboard-om, red za ostale `utils` fajlove; §8 imena baza `jovicData` i `jovicData-dev`; §13 uvod opisuje sadašnje stanje umesto početnog; §15 red „Posle audita" (15, 16, 17)
  2. `coding-standards.md`: bez „481 linija"; prebacivanje stranica i uklanjanje `TabTitle` u prošlom vremenu
  3. `AGENTS.md`: Lint bez zastarele napomene; dodate komande za migracije i `npm run icons`
  4. `README.md`: NextAuth v4 sa linkom na next-auth.js.org, CredentialsProvider (email i lozinka), izmena posta u „Auth and post ownership" i nova stavka 4 u „Post approval" (samo vlasnik menja, ponovno odobrenje, mejl i pri izmeni)
  5. `bitne-stvari.md`: `TabTitle`, `robots` blok i CORS u prošlom vremenu
  6. nalazi audita kopirani u feature fajl 14 (poglavlje Nalazi), jer se Notes menjaju pri učitavanju sledećeg feature-a

## History

<!-- Keep this updated. Earliest to latest -->

### Wednesday, 04.11.2026. | 15:33 — Audit projekta i plan rada

Pre ijedne izmene urađen je audit celog projekta: pregledan je kod, pokrenute su provera zavisnosti i lista zastarelih paketa, i napravljen je production build. Najteži nalazi su bili sledeći. Pravljenje i brisanje blog postova nisu imali nikakvu proveru na serveru, pa je svako mogao da obriše bilo koji post ili da napiše post pod tuđim imenom, a post je bio vezan za ime za prikaz, ne za nalog. Next.js 14.0.0 je bez podrške od oktobra 2025. i nosi veliki broj poznatih propusta, kao i paketi za bazu i za prijavu, ukupno 31 advisory od kojih četiri Critical. Zbog načina na koji se tema učitava, server šalje praznu stranicu, pa se sav sadržaj pojavljuje tek kada se učita JavaScript, što je provereno u izgrađenom HTML-u. Post sa dve veće slike prelazi Vercel-ov limit veličine zahteva, a forma se ipak resetuje kao da je post sačuvan. Uočeni su i propusti u metadata podacima, gde je slika za deljenje linka bila mala ikonica sa adrese jednog preview deployment-a, zatim učitavanje fontova koje blokira prvi prikaz, lista bloga koja iz baze vuče sve slike svakog posta i nekoliko sitnica u kodu. SCSS i CSS fajlovi su potpuno usklađeni, a redirect-i starih adresa blog postova su dobro urađeni.

Vlasnik je odlučio da blog ostane otvoren za registraciju preko Google-a i preko email-a sa lozinkom, bez potvrde email-a, jer služi kao živa demonstracija CRUD-a za regrutere. Svaki tuđi post i svaka izmena posta čekaju njegovo odobrenje, neodobren post se briše, a o postu na čekanju ga obaveštava mejl kroz isti EmailJS template kao kontakt forma. Limit je 1 MB po slici. Tema prati operativni sistem dok posetilac ne klikne prekidač, koji ima dva stanja. Ključne reči i alt tekstovi sa imenom ostaju kakvi jesu, a nove naslove i opise stranica vlasnik odobrava pre upisa. Projekat ostaje na JavaScript-u, a stilovi na CSS-u i SCSS-u sa Live Sass Compiler-om; uvode se testovi i Prettier, sa jednim formatirajućim commit-om za ceo projekat. Lokalni razvoj prelazi na posebnu dev bazu, a pre svake promene podataka pravi se backup. Redosled rada: alati i radni tok, dev baza i backup, hitna zaštita API-ja, zakrpe u okviru iste verzije, prelazak na Next 16, pa tek onda odobravanje, izmena posta, tema, metadata, fontovi, performanse i sitnice.

### Wednesday, 04.11.2026. | 16:18 — Odluke pre starta

Vlasnik je pre početka rada odlučio o svim otvorenim pitanjima iz plana, pa feature fajlovi više nemaju ništa za potvrdu na startu. Za registraciju važi ime od 3 do 35 karaktera i lozinka od 10 do 72, a utvrđeni su i tačni tekstovi svih novih poruka na sajtu. Postovi na čekanju stoje na vrhu dashboard-a, iznad forme, a ceo post se vidi proširivanjem kartice. Izmenjen post nestaje sa javnog bloga dok ga vlasnik ponovo ne odobri, bez čuvanja dve verzije. Sitemap i robots su obavezni jer vlasnik koristi Google Search Console, ikonice se prave iz malog SVG logoa koji je isti znak kao sadašnji favicon, a podrazumevana robots podešavanja se brišu iz metadata. Uvedeno je pravilo vlasnika da je sve što može serversko, a ono što mora da bude klijentsko ide u posebnu komponentu koja se uvozi u serversku. Zato stranice za dashboard, prijavu i registraciju prelaze na serversku stranicu sa klijentskom komponentom već pri prvoj izmeni, a naslov taba dolazi iz metadata, pa se stara funkcija za naslov taba briše zajedno sa komentarima uz nju.

### Wednesday, 18.11.2026. | 18:03 — Alati i radni tok

Postavljen je radni tok za doradu projekta. Napravljena je razvojna grana iz glavne, a dokumentacija projekta i uputstva za rad prvi put su ušli u repo. Env fajlovi su sada u potpunosti van git-a, osim primera sa praznim vrednostima koji sadrži osam postojećih ključeva i adresu za NextAuth. Uvedeni su Prettier, Vitest sa prvim testovima za pomoćne funkcije, komanda za kompajliranje jednog SCSS fajla i provera da li se svi SCSS i CSS parovi poklapaju, a README je dobio uputstvo za razvoj.

Ceo projekat je formatiran u posebnom commit-u, u kome je promenjeno 95 fajlova, dok su svih 320 komentara ostali identični, a generisani CSS nije diran. Vlasnik je odlučio da provera SCSS i CSS parova ne razlikuje velika i mala slova u hex bojama, jer Prettier te boje piše malim slovima. Testovi, provera stilova, provera formata i production build prolaze.

### Saturday, 21.11.2026. | 19:30 — Dev okruženje i backup

Lokalni razvoj više ne koristi produkcionu bazu. Na istom Atlas cluster-u napravljena je posebna dev baza, potpuna kopija produkcije sa 16 postova i 2 korisnika i istim indeksima, a sajt lokalno radi na njoj: blog, Google login i registracija sa prijavom email-om su provereni. Produkcioni connection string ostaje lokalno samo za skripte, a sav env je u jednom lokalnom fajlu. Na Vercel-u Production i dalje koristi produkcionu bazu, a Preview dev bazu, pa ništa sa preview adrese ne može da upiše u produkciju.

Uvedene su komande za pregled baze, backup i vraćanje backup-a. Vraćanje podrazumevano samo ispisuje plan, upisuje tek uz izričit flag, za produkciju traži kucanje imena baze, ne briše postojeće dokumente bez posebnog flag-a i odbija rad ako dev i produkcija pokazuju na istu bazu. README je dobio uputstvo za bazu i backup, a Prettier više ne prijavljuje razliku u krajevima redova na Windows-u. Uočeno je da dashboard prikazuje samo jedan post jer je vlasnik promenio ime na Google nalogu, što rešava vezivanje postova za nalog u sledećem feature-u, gde se rade i promena i zaštita tri tajne na Vercel-u. Do prelaska stranica bloga na direktno čitanje baze, Preview prikazuje produkcione postove, a lokalni build traži produkcionu adresu za čitanje postova.

### Sunday, 22.11.2026. | 22:00 — Zaštita API-ja i vlasništvo postova

Pravljenje i brisanje blog postova sada rade samo za ulogovane korisnike. Autor i vlasnik posta uzimaju se iz sesije, a ne iz podataka koje šalje browser, i vlasnik je vezan za nalog (Google ili email sa lozinkom), a ne za ime ili email. Svako može da obriše samo svoje postove, a vlasnik sajta kao admin može da obriše bilo koji. Server proverava sva polja posta i obe slike, sa limitom od 1 MB po slici, sam određuje jedinstven slug i vraća jasne poruke o greškama, a dashboard više ne prikazuje uspeh kad server odbije post i ne prazni formu. Dashboard prikazuje postove po vlasniku, a javni API više ne otkriva vlasnika posta.

Registracija proverava ime, email i dužinu lozinke i na serveru, lozinke se jače hešuju, a zauzet nalog daje čitljivu poruku. Login za nepostojeći email i pogrešnu lozinku daje istu poruku, a prijava više ne vraća hash lozinke. Stranice za dashboard, prijavu i registraciju su prešle na serversku stranicu sa klijentskom komponentom, naslov taba dolazi iz metadata, a pretraživači ih ne indeksiraju. CORS header-i na API-ju su uklonjeni.

Svi postojeći postovi su migracijom dodeljeni vlasniku, prvo na dev bazi, pa na produkciji posle novog backup-a. Na Vercel-u je dodat admin nalog, a sve tri osetljive tajne (baza, Google i NextAuth) su zamenjene novim vrednostima i sačuvane kao Secret, a stare su ugašene. Testovi, provera stilova i formata i production build prolaze, a ručno su provereni test korisnik, admin, slike oko 1 MB, poruke za login i registraciju i naslovi stranica.

### Thursday, 26.11.2026. | 15:39 — Patch verzije unutar istih major verzija

Next.js, njegova ESLint konfiguracija, paket za prijavu, paket za bazu, SWR i paket ikonica podignuti su na najnovije zakrpe u okviru istih major verzija, bez prelaska na novu major verziju. Pre izmene npm audit je prijavljivao 29 paketa sa propustima, od toga 19 Critical, 2 High, 5 Moderate i 3 Low, a posle izmene i jedne bezbedne ispravke zavisnosti uz odobrenje vlasnika ostala su 2, sam Next.js kao Critical i PostCSS koji dolazi uz njega kao High. Oba se zatvaraju tek prelaskom na Next 16 u sledećem feature-u.

Pregledane su beleške o izmenama za Next.js 14.1 i 14.2 i za paket za bazu. Nova verzija Next-a više nije pronalazila slike koje se uvoze iz javnog foldera, pa je build padao; to je rešeno jednim alias-om u podešavanjima putanja, bez izmene ijednog import-a i bez opcije koju editor prijavljuje kao zastarelu. Nova verzija paketa ikonica više nema ikonice za Photoshop i Premiere Pro, pa bi sekcija tehnologija pala u browser-u; po odluci vlasnika zamenjene su istim ikonicama iz drugog seta, u konturnom stilu. Paket za bazu ostaje na verziji iz plana. Testovi, provera stilova i formata i production build prolaze, a vlasnik je ručno proverio sajt na dev bazi.

### Thursday, 26.11.2026. | 23:55 — Next.js 16 i React 19

Projekat je prešao sa Next.js 14 na aktuelni Next.js 16 i sa React 18 na React 19, pa je ponovo na podržanoj verziji. Pre izmene su pročitani zvanični vodiči za verzije 15 i 16, a upgrade je urađen ručno, bez automatskog alata, da bi svaka izmena bila pod kontrolom. Stranice i API rute sada čitaju parametre adrese na novi, asinhroni način, uključujući i stranicu za prijavu, koju je otkrio dev log. Zastarela opcija za prioritetno učitavanje slika zamenjena je novom na logou i na tastaturi na početnoj. Nova podrazumevana podešavanja za slike ne pogađaju projekat, a build radi sa novim podrazumevanim bundler-om i postojećim alias-om za javni folder. Ostali paketi već podržavaju React 19, pa nijedan nije trebalo podizati. Na Vercel-u je Node.js podignut sa 22 na 24. Posle upgrade-a npm audit ne prijavljuje nijedan propust, ni za produkcione ni za razvojne pakete.

Umesto uklonjene Next komande za lint uveden je ESLint 10 sa novim oblikom konfiguracije i Prettier pravilima, a editor ga primenjuje pri čuvanju fajla. Vlasnik je izabrao verziju 10 jer verzija 9 više nije podržana, uz tri upozorenja pri instalaciji dok dodaci ne objave podršku. Lint je prijavio četiri greške i nijedno upozorenje. Apostrofi na stranici za nepostojeću adresu su zapisani na ispravan način, bez promene teksta, a jedna greška u učitavanju teme je po odluci vlasnika privremeno utišana do sređivanja teme. Pri ručnom testu vlasnik je u konzoli video grešku sa preusmeravanjem na dashboard i login, jer je preusmeravanje pokretano usred iscrtavanja stranice. To je ispravljeno uz isto ponašanje. Next 16 više sam ne isključuje glatko skrolovanje pri prelasku na drugu stranicu. Probano je podešavanje koje vraća staro ponašanje, ali su tada linkovi na sekcije početne radili tek iz drugog pokušaja, pa je vraćeno i zapisano za proveru pri sređivanju teme. Poruke ispod formi za prijavu i registraciju se teško uočavaju, pa je njihovo isticanje zapisano za poslednji feature. README je dobio novu verziju i komandu za lint. Lint, testovi, provera stilova i formata i production build prolaze, a vlasnik je ručno proverio ceo sajt na dev bazi. Preview build na Vercel-u se proverava posle push-a.

### Friday, 27.11.2026. | 20:13 — Odobravanje postova

Na javni blog sada ide samo ono što vlasnik odobri. Postovi vlasnika se objavljuju odmah, a postovi svih ostalih čekaju odobrenje i ne vide se ni u listi bloga ni na sopstvenoj adresi, gde posetilac dobija stranicu za nepostojeću adresu. O tome da li post čeka odlučuje server po nalogu iz sesije, a ne po podacima koje šalje browser. Autor u svom dashboard-u vidi i postove na čekanju sa oznakom „Awaiting approval" i može da ih obriše, pa regruter i dalje prolazi ceo krug bez vlasnika. Vlasnik na vrhu dashboard-a, iznad forme, ima sekciju sa postovima na čekanju; svaka kartica prikazuje naslov, autora i datum, a ceo post se otvara u istom izgledu kao na blogu. Odobravanje i brisanje sme samo vlasnik, server to proverava pri svakom zahtevu, a odobravanje prihvata isključivo promenu statusa i ništa drugo. Kad neko drugi napravi post, vlasniku stiže mejl kroz isti template kao kontakt forma, a neuspelo slanje ne obara čuvanje posta. Pravila pristupa, filteri za liste i sadržaj mejla su izdvojeni i pokriveni testovima.

Postojećim postovima migracija upisuje status: postovi vlasnika ostaju javni, a tuđi čekaju odobrenje. Vlasnik je odobrio ovo pravilo umesto da svi stari postovi budu odobreni, jer na produkciji daje isti rezultat, pošto su svih 16 postova njegovi, a nijedan tuđi post ne može da bude odobren bez njega. Napravljen je backup produkcije, a na dev bazi je migracija označila 17 postova vlasnika kao javne i jedan test post kao post na čekanju. Migracija produkcije se pokreće uz odobrenje vlasnika, neposredno pre spajanja u glavnu granu. Usput je adresa nepostojećeg posta počela da vraća ispravan odgovor za nepostojeću stranicu. Odobrene su i nove poruke o greškama, a jedan postojeći komentar je uz odobrenje vlasnika skraćen jer više nije bio tačan. Komponenta za prikaz posta sa bloga koristi se i u dashboard-u, a njeno premeštanje među zajedničke komponente, zajedno sa stilovima i komentarima, zapisano je za poslednji feature. Lint, testovi, provera stilova i formata i production build prolaze, a vlasnik je ručno proverio ceo tok na dev bazi.

Istog dana je odobravanje pušteno u produkciju. Preview build sa razvojne grane je prošao, napravljen je nov backup produkcije, a probni prolaz migracije pokazao je da svih 16 postova vlasnika ostaje javno i da nijedan ne čeka odobrenje. Vlasnik je zatim sam pokrenuo upis u produkcionu bazu, pa je spojio razvojnu granu u glavnu. Provera živog sajta sa strane potvrdila je da blog prikazuje svih 16 postova, da se vlasnik posta ne šalje u browser, da nepostojeći post daje odgovor za nepostojeću stranicu, da liste na čekanju i odobravanje bez prijave odbijaju zahtev i da stari linkovi blog postova i dalje preusmeravaju. Vlasnik je u produkcionom dashboard-u video praznu sekciju postova na čekanju i nijednu oznaku čekanja na svojim postovima.

### Friday, 27.11.2026. | 22:14 — Preusmeravanje posle prijave

Vlasnik je na produkciji primetio da se posle prijave, preko Google-a ili email-a sa lozinkom, na trenutak vidi prazna forma za prijavu, pa tek onda dashboard. Uzrok je bio što se posle prijave korisnik vraćao na stranicu sa koje je kliknuo, odnosno na stranicu za prijavu, koja se ponovo učitavala. Browser je tek tada saznavao da je korisnik ulogovan, na kratko prikazivao formu i tek onda prelazio na dashboard. Sada prijava vodi pravo na dashboard, a stranica za prijavu već na serveru prebacuje ulogovanog korisnika na dashboard, pa forma ne stigne da se pojavi. Neuspešna prijava i dalje ostaje na stranici za prijavu sa istom porukom, a izgled se nije promenio. Lint, testovi i production build prolaze, a vlasnik je ručno proverio oba načina prijave, pogrešnu lozinku, otvaranje stranice za prijavu kad je već ulogovan i odjavu.

### Saturday, 28.11.2026. | 19:11 — Izmena posta

Blog sada ima i izmenu posta, pa je ceo CRUD na mestu. Post menja samo njegov vlasnik, a vlasnik sajta tuđe postove i dalje samo odobrava ili briše. Server za svaku izmenu proverava prijavu i vlasništvo iz sesije, primenjuje ista pravila kao pri pravljenju posta i prihvata samo polja koja smeju da se menjaju. Slug, autor, vlasnik i datum pravljenja ostaju isti, pa stari linkovi ne pucaju. Slike su pri izmeni opcione: ako se ne izabere nova, ostaje stara, a nova slika i dalje sme da ima najviše 1 MB. Izmena vlasnika sajta se objavljuje odmah. Izmena bilo koga drugog vraća post na čekanje, pa post nestaje sa javnog bloga dok ga vlasnik ponovo ne odobri, a vlasniku stiže mejl da je post izmenjen. U sekciji postova na čekanju izmenjen post ima oznaku „Edited", bez promene šeme baze i bez migracije.

Svaki post u dashboard-u ima dugme „Edit". Ista forma služi za pravljenje i za izmenu: popunjava se vrednostima posta, prikazuje trenutne slike, slug je zaključan, a dugme „Cancel" vraća formu na pravljenje novog posta. Po odluci vlasnika, glavna komponenta dashboard-a je isečena na manje delove: listu postova, formu, deo forme za jednu polovinu posta, polje za sliku i posebnu logiku za čuvanje. Stilovi su podeljeni po tim delovima bez promene pravila, a postojeći komentari su premešteni doslovno uz svoj kod. Odobreni su tekstovi za grešku pri izmeni, zabranu izmene tuđeg posta, oznaku izmenjenog posta i naslov mejla. Pravila pristupa, validacija izmene, oznaka izmenjenog posta i mejl pokriveni su testovima. Lint, testovi, provera stilova i formata i production build prolaze, a vlasnik je ručno proverio ceo tok na dev bazi, uključujući i odbijanje izmene tuđeg posta iz konzole.

### Sunday, 29.11.2026. | 18:35 — Tema i server rendering

Server sada šalje celu stranicu sa sadržajem, pa se sajt vidi i pre učitavanja JavaScript-a, što je bio najveći nalaz audita. Tema je prešla na gotovu biblioteku za teme: postavlja se pre prvog prikaza, bez bljeska, sajt prati temu operativnog sistema i odmah reaguje na njenu promenu, a posle klika na prekidač pamti izbor. Posetioci kojima je stara implementacija sama upisala temu ponovo prate sistem, jer se izbor čuva pod novim ključem. Stara komponenta za temu je po odluci vlasnika obrisana zajedno sa svojim komentarima. Slike i stilovi koji zavise od teme sada se biraju samo CSS-om: logo, slike u sekciji o meni, linija u sekciji tehnologija i prekidač, čija su oba opisa na prelazu mišem tačna od prvog prikaza. Prekidač je pravo dugme, radi sa tastature i vidljivo je kad je fokusiran, a izgled sajta u oba moda je isti kao pre. Nova komanda posle build-a proverava da početna i portfolio stižu sa servera sa naslovima i navigacijom; na starom build-u pada, na novom prolazi, i pokrivena je testom.

Po odluci vlasnika obrisana je komponenta tastature i miša sa početne, koja se odavno nije prikazivala, zajedno sa svojim stilovima i svim njenim slikama. Ponovo je probano podešavanje koje pri prelasku na drugu stranicu gasi glatko skrolovanje. Linkovi na sekcije početne sa druge stranice u razvojnom režimu i dalje nisu radili iz prvog klika, ali se pokazalo da je problem postojao i pre ovog feature-a i da u production build-u nije postojao. Uzrok je bio što se sekcija tražila posle fiksnog kratkog vremena, pre nego što se u razvojnom režimu pojavi. Po odluci vlasnika to je ispravljeno tako da se sekcija traži dok se ne pojavi, najduže dve sekunde, pa je podešavanje za skrolovanje ostalo: nova stranica se otvara odmah na vrhu, a skrol unutar stranice ostaje gladak. Prelazak dve komponente početne na serverske, kojima tema više ne treba, zapisan je za poslednji feature. Lint, testovi, provera stilova i formata, production build i provera serverskog HTML-a prolaze, a vlasnik je ručno proverio temu, prekidač, slike u oba moda, rad bez JavaScript-a i skrolovanje.

### Monday, 30.11.2026. | 20:08 — Metadata, slika za deljenje i ikonice

Sajt sada ima sređene podatke za pretraživače i društvene mreže. Sve adrese u tim podacima vode na pravi domen, a ne na adresu nekog preview deployment-a. Svaka javna stranica ima svoj naslov sa imenom vlasnika na kraju i svoj kratak opis, do 155 karaktera, koliko Google prikazuje u rezultatima. Ranije je na skoro svim stranicama stajao isti opis od oko 340 karaktera. Vlasnik je odobrio sve nove naslove i opise pre upisa. Opis blog posta je prvi opis iz posta, skraćen na celoj reči kad je predugačak. Svaka stranica pokazuje na svoju zvaničnu adresu, a naslov, opis i slika za deljenje definišu se na jednom mestu za sve stranice, jer bi se inače izgubili na stranicama koje postavljaju sopstvene podatke. To je pokriveno testovima. Stranice dashboard-a, prijave i registracije dobile su kratke naslove i i dalje su skrivene od pretraživača.

Umesto male ikonice od 96 piksela, link ka sajtu na društvenim mrežama i u aplikacijama za poruke sada prikazuje veliku sliku sa logoom, imenom, zanimanjem i adresom sajta, u bojama i fontovima sajta. Slika se pravi iz koda jednom, pri build-u. Fontovi su dodati u projekat zajedno sa licencom, da build ne bi zavisio od spoljnog servisa, a vlasnik je posle dve izmene odobrio izgled. Ikonice za tab, telefone i Apple uređaje prave se iz malog logoa jednom komandom, koja je pokrivena testom i upisana u uputstvo, a stari fajlovi su ostali netaknuti. Stranice tri kategorije portfolija se prave unapred, pri build-u, a svaka druga adresa u portfoliju daje stranicu za nepostojeću adresu. Usput je zatvorena sitna rupa zbog koje jedna takva adresa nije davala tu stranicu.

Sajt sada ima mapu sajta sa svim javnim stranicama i odobrenim postovima, sa datumom poslednje izmene. Mapa se osvežava najviše jednom na sat, bez novog deploy-a. Fajl za pretraživače zabranjuje samo API i pokazuje na mapu, a dashboard nije zabranjen, da bi Google video da ga ne sme indeksirati. Uklonjena su podrazumevana podešavanja za pretraživače i stari unosi za ikonice, a ključne reči i potvrda vlasništva za Google ostaju. Lint, testovi, provera formata, production build i provera serverskog HTML-a prolaze. Posle puštanja u produkciju vlasnik proverava sliku u alatu za pregled linkova i prijavljuje mapu sajta u Google Search Console.

### Tuesday, 01.12.2026. | 21:25 — Fontovi sa sajta

Fontovi se više ne preuzimaju sa Google-a pri svakoj poseti, što je bio jedan od nalaza audita, jer je to učitavanje blokiralo prvi prikaz stranice. Sada se pri build-u ugrađuju u sam sajt i stižu sa iste adrese kao i ostatak sajta. Browser ih dobija odmah na početku učitavanja stranice, a tekst se do tada prikazuje rezervnim fontom podešenim tako da se raspored ne pomera. Za tekst se umesto 18 varijanti učitavaju samo četiri težine koje sajt zaista koristi, bez kosih slova. Font naslova je jedan fajl koji pokriva sve težine. Oba fonta imaju i slova sa kvačicama, pa ime vlasnika izgleda kao ostatak teksta. Svi stilovi koji su direktno navodili ime fonta sada koriste zajedničku vrednost, a izgled sajta je ostao isti.

Fontovi za sliku za deljenje linka nisu dirani. U izgrađenom sajtu nema nijednog zahteva ka Google-u. Lint, testovi, provera stilova i formata, production build i provera serverskog HTML-a prolaze.

Istog dana su metadata, slika za deljenje i fontovi pušteni u produkciju. Provera živog sajta potvrdila je naslove, opise, zvanične adrese, sliku za deljenje u punoj veličini, fajl za pretraživače i mapu sajta sa 25 adresa, kao i da nema zahteva ka Google-u za fontove. Vlasnik je u alatu za pregled linkova na LinkedIn-u video ispravnu sliku, naslov i opis, a mapu sajta je prijavio u Google Search Console, gde je prihvaćena sa svih 25 stranica. Na umanjenoj slici u LinkedIn-u adresa sajta na dnu se slabo vidi.

### Friday, 04.12.2026. | 15:46 — Podaci i performanse bloga

Stranice bloga sada čitaju postove direktno iz baze, umesto da server zove sopstveni API preko adrese sajta. Čitanje postova je izdvojeno na jedno mesto koje koriste i stranice i API, a API je posle toga samo tanak sloj oko njega. Provere prijave i prava ostale su u API-ju, kao i pre. Po odluci vlasnika, obe stranice bloga i dalje se prave pri svakoj poseti, pa se nov, izmenjen ili odobren post vidi odmah, bez novog deploy-a. Post se pri jednoj poseti čita iz baze jednom, iako ga koriste i naslov taba i sama stranica; to je provereno privremenim zapisom u log-u.

Lista bloga iz baze uzima samo ono što kartica prikazuje, bez druge slike i bez sadržaja posta, a po odluci vlasnika isto vraća i javni API. Na dev bazi sa 19 postova podaci liste su pali sa oko 5,8 MB na oko 3,0 MB, a odgovor stranice bloga sa oko 1,9 na oko 0,7 sekundi. HTML stranice bloga je ostao gotovo iste veličine, 6.159.024 B pre i 6.158.996 B posle, jer druga slika i sadržaj posta ni ranije nisu bili u njemu; ušteda je u prenosu od baze do servera. Konekcija na bazu se sada otvara jednom i koristi ponovo, a posle neuspeha sledeći pokušaj kreće iznova. Modeli se više ne prave iznova pri svakom učitavanju. Po odluci vlasnika uklonjeni su jedan komentar uz modele, koji više nije bio tačan, i upozorenje paketa za bazu u log-u, bez promene ponašanja.

Adresa sajta za pozive ka sopstvenom API-ju više nije potrebna, pa su po odluci vlasnika uklonjeni ta podešavanja, tri provere koje su zavisile od njih i njihovi komentari. Build sada prolazi i bez te vrednosti. Vlasnik je uklanja iz lokalnog podešavanja i sa Vercel-a posle spajanja u glavnu granu. Uočeno je da nepostojeći post prikazuje stranicu za nepostojeću adresu, ali sa statusom kao da stranica postoji; tako je i na živom sajtu od ranije, pa je zapisano za odluku vlasnika. Nove funkcije i konekcija su pokrivene testovima. Lint, testovi, provera stilova i formata, production build i provera serverskog HTML-a prolaze, a vlasnik je ručno proverio post test korisnika, odobravanje i izmenu posta na dev bazi.

Istog dana su podaci i performanse bloga pušteni u produkciju. Provera živog sajta potvrdila je da blog, post i mapa sajta rade, da javni API vraća samo polja kartice i da lista na čekanju bez prijave odbija zahtev. Vlasnik je zatim uklonio adresu za pozive ka sopstvenom API-ju sa Vercel-a i iz lokalnog podešavanja.

### Saturday, 05.12.2026. | 12:28 — Komponente, stilovi i sitnice

Sređene su sitnice iz audita i odluke vlasnika iz ranijih feature-a. Klase elemenata više ne dobijaju reči „undefined" i „false" kada neka klasa nije prosleđena ili uslov nije ispunjen, za šta je uvedena mala funkcija za spajanje klasa, pokrivena testovima. To je provereno u celom izgrađenom HTML-u i na stranicama koje se prave pri svakoj poseti. Odjava je ispravljena tako da proverava stvarnu adresu stranice, jer se ranije oslanjala na vrednost koja u novom načinu rutiranja ne postoji.

Poruke o grešci ispod formi za prijavu i registraciju sada su crvene, podebljane i malo veće, sa posebnom nijansom crvene za svetlu i tamnu temu, koju je vlasnik izabrao i koja je dobro čitljiva na obe pozadine. Poruka se prikazuje samo kad greška postoji, pa se raspored forme bez greške nije promenio. Komponenta za prikaz posta, koju koriste i blog i admin pregled postova na čekanju, premeštena je među zajedničke komponente zajedno sa svojim stilovima. Stilovi su podeljeni tako da ništa nije izgubljeno ni duplirano, a svi komentari su ostali doslovno uz svoj kod. Komponenta za skrolovanje je premeštena na ispravno mesto u strukturi stranice, a tekstualni deo sekcije o meni sada se u potpunosti pravi na serveru.

Na slici za deljenje linka adresa sajta je sada u punoj boji i veća, da bi se videla i na umanjenoj slici u LinkedIn-u. Lint, testovi, provera stilova i formata, production build i provera serverskog HTML-a prolaze. Posle puštanja u produkciju vlasnik ponovo proverava link u alatu za pregled linkova na LinkedIn-u.

### Thursday, 10.12.2026. | 02:08 — Slike, pregled koda i kraj plana

Sve slike sajta sada imaju imena bez razmaka, sa crticama između reči, pa su i njihove adrese čiste i ne pucaju pri kopiranju. Ime vlasnika u imenu slike ostaje zbog pretraživača. Usput je ispravljena i greška u imenu malog logoa. Vlasnik je odlučio da se preimenuju i slike koje sajt ne koristi, jer ih nijedan drugi sajt ne koristi. Pravila u dokumentaciji, koja su navodila da su razmaci namerni, usklađena su sa ovom odlukom. Provereno je da sve slike iz izgrađenog sajta postoje.

Dok se slika ne učita, na njenom mestu više nije prazan prostor. Kartice portfolija i slike vlasnika u sekcijama o meni i kontakt prikazuju mutnu verziju slike, koja se pravi pri build-u. Slike blog postova dolaze iz baze, pa po odluci vlasnika umesto mutne slike dobijaju sivu pozadinu sa talasom svetla, bez izmene baze i bez opterećenja stranice. Pozadina nestaje čim se slika učita. Izbor između te dve vrste pokriven je testovima.

Vlasnik je dobio spisak zakomentarisanog koda sa kratkim opisom svakog mesta, pa je sam obrisao deo, a ostatak je ostao. Sekcija tehnologija na početnoj sada se pravi na serveru i u stranici šalje svih 39 tehnologija, a ne samo prvih osam, pa ih pretraživači vide sve. U browser-u radi samo dugme za prikaz više ili manje tehnologija, a izgled i ponašanje su isti kao pre.

Zbirna provera celog plana je prošla. Živi sajt odbija svaku izmenu postova bez prijave, Next je na podržanoj verziji bez poznatih propusta, a odobravanje, izmena, server rendering, tema, metadata, ikonice i fontovi rade u produkciji. U međuvremenu su objavljeni novi propusti u paketu za bazu. Po odluci vlasnika paket je podignut na najnoviju zakrpu iste verzije, koja zatvara tri od njih. Poslednji, u driver-u za bazu, zatvara tek nova major verzija paketa, pa je za nju napravljen nov feature, zajedno sa podsetnikom vlasniku da doda nove tehnologije. Lint, testovi, provera stilova i formata, production build i provera serverskog HTML-a prolaze, a blog je proveren na dev bazi posle zakrpe.

### Saturday, 12.12.2026. | 14:33 — Nova verzija paketa za bazu i nove tehnologije

Paket za rad sa bazom prešao je na aktuelnu major verziju, zajedno sa novim driver-om za MongoDB, pa je zatvoren i poslednji poznati propust. Provera zavisnosti sajta sada ne prijavljuje nijedan propust, a pre izmene je prijavljivala dva Critical. Pre izmene su pročitani zvanični vodiči za sve verzije između stare i nove, kako za paket, tako i za driver. Kod projekta ne koristi ništa od onoga što je uklonjeno ili promenjeno, pa kod za bazu nije trebalo menjati. Verzija MongoDB servera na cluster-u pročitana je iz same baze i novi driver je podržava. Po odluci vlasnika zamenjen je komentar uz podešavanje koje zadržava dosadašnje ponašanje upita, jer stari tekst više nije bio tačan. Uputstvo sada navodi noviju minimalnu verziju Node.js-a, koju traži nova verzija paketa. Po odluci vlasnika, u istom feature-u su zakrpljena i dva propusta u alatima koje koristi samo razvoj, pa ni puna provera zavisnosti ne prijavljuje ništa.

Na dev bazi su proverene sve komande za bazu. Vraćanje rezervne kopije u probnom režimu ispravno čita i stari backup napravljen pre izmene, a novi backup ima isti format. Na production serveru sa dev bazom rade početna, blog, post i mapa sajta, a svaka izmena bez prijave se odbija. Kroz API je sa privremenim test nalogom prošao ceo krug: registracija, poruka za zauzet nalog, prijava, pravljenje, izmena i brisanje posta, uz odbijeno odobravanje od običnog korisnika. Test nalog je posle obrisan. Vlasnik je u browser-u proverio prijavu preko Google-a i odobravanje.

Na početnu su dodate nove tehnologije. Neon je među osam vidljivih, na mestu MongoDB-a, koji je zajedno sa Supabase-om, Prisma-om, PostgreSQL-om i Docker-om među tehnologijama koje se vide posle klika na dugme za prikaz više, pa ih je sada ukupno 44. Vlasnik je posle sam doradio tekstove. Lint, testovi, provera stilova i formata, production build i provera serverskog HTML-a prolaze.

### Wednesday, 16.12.2026. | 17:48 — Završni audit

Posle puštanja nove verzije paketa za bazu u produkciju urađen je završni audit celog projekta, po uzoru na prvi audit sa početka rada. Audit je samo čitao i proveravao, bez izmene koda, paketa i baze. Živi sajt radi sa novom verzijom paketa: sve javne stranice, blog, post, mapa sajta i preusmeravanja starih adresa, a svaka izmena bez prijave se odbija. Provera zavisnosti ne prijavljuje nijedan propust, a lint, svi testovi, provera stilova i formata, production build i provera serverskog HTML-a prolaze, pri čemu build nema nijedno upozorenje. Dev baza zauzima mali deo prostora, a njeni indeksi odgovaraju modelima.

Nijedan nalaz nije Critical ni High. Najvažniji su tri Medium nalaza. Broj postova po nalogu nije ograničen, pa bi jedan nalog mogao da popuni zajedničku bazu. Stranica bloga šalje oko 2 MB, jer su slike svih kartica ugrađene u nju. Funkcije sajta rade u SAD, a baza je verovatno u Evropi. Ostali nalazi su sitni: preusmeravanje sa dashboard-a tek u browser-u, način na koji API označava svoje odgovore, nedostatak osnovnih bezbednosnih header-a, email koji razlikuje velika i mala slova, novije verzije paketa, dve komponente koje mogu da budu serverske, dve preko 200 linija i šest nekorišćenih slika. Nepostojeći post i dalje vraća status kao da stranica postoji, ali je skriven od pretraživača.

Po odluci vlasnika, dokumentacija je odmah usklađena sa stvarnim stanjem projekta, a za ostale nalaze su napravljena tri nova feature-a, redom: zaštita i serverske sitnice, brzina bloga, pa email, paketi i pravila projekta. Slike ostaju u bazi, a za kartice bloga vlasnik je izabrao rešenje u kome ih sajt umanjuje pri prikazu. Druga opcija ostaje zapisana kao podsetnik. O nepostojećem postu i nekorišćenim slikama vlasnik odlučuje kad ti feature-i dođu na red. Nalazi su sačuvani i u opisu ovog feature-a, da ostanu i posle učitavanja sledećeg.
