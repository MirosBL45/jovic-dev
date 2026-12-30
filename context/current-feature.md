# Current Feature: 17 — Email, paketi i pravila projekta

## Status

<!-- Not Started|In Progress|Completed -->

Completed

## Goals

<!-- Goals & requirements -->

- **Email bez razlike u velikim i malim slovima** (nalaz 3, Low):
  1. jedna zajednička funkcija u `src/utils/` (`trim` + mala slova), sa testovima; koriste je registracija (`api/auth/register/route.js`) i login (`authOptions.js`)
  2. pre izmene pročitati emailove u dev bazi (urađeno, vidi Notes) i u produkcionoj, uz odobrenje vlasnika
- **Paketi, patch i minor** (nalaz 17, Low):
  1. `next` i `eslint-config-next`, `mongoose` (tačne verzije u `package.json`), `eslint`, `eslint-config-prettier`, `prettier`, `sass`, `vitest`
  2. pre podizanja pročitati release notes, posle podizanja `npm audit`; bez `npm audit fix --force`
  3. ako novi `prettier` drugačije formatira fajlove, prvo pitati vlasnika
- **Pravila projekta** (nalazi 10–12, Low):
  1. `src/app/not-found.js` postaje serverski, a brojač i povratak na početnu idu u posebnu klijentsku komponentu; uklanja se dupli import `./globals.css`; izgled ostaje isti
  2. `portfolio/[category]/JustLinks.jsx` dobija kategoriju kao prop i postaje serverska komponenta; izgled i aktivno dugme ostaju isti
  3. `PostForm.jsx` (220 linija) i `Navbar.jsx` (214): samo odluka vlasnika
- **Šest nekorišćenih slika u `public/`** (nalaz 15, Info): samo odluka vlasnika
- **Dashboard i login se naizmenično otvaraju** (review feature-a 15, Low):
  1. prvo ponoviti problem (blokiran `/api/auth/session`) i proveriti da li je postojao i pre feature-a 15
  2. predložiti rešenje vlasniku pre koda
  3. posle popravke i dalje radi: istek sesije dok je dashboard otvoren vodi na login, a ulogovan korisnik koji otvori login ide pravo na dashboard, bez prazne forme

## Notes

<!-- Any extra notes -->

- Treća popravka posle audita 14; spec: `context/features/17-email-paketi-i-pravila.md`, nalazi: `context/features/14-zavrsni-audit-done.md` (brojevi 3, 10, 11, 12, 15 i 17). Naizmenično otvaranje dashboard-a i login-a je iz review-a feature-a 15
- Otvoreno za potvrdu na startu (odgovori idu ovde, kao Odluke vlasnika):
  1. čitanje produkcione baze: samo broj emailova sa velikim slovima i broj sukoba, bez ispisa adresa i bez upisa. Ako ih nema, migracija nije potrebna. Ako ih ima bez sukoba, preporuka je migraciona skripta (backup, dev, pa produkcija uz odobrenje), jer login onda i dalje traži tačan email preko indeksa. Ako ima sukoba, odlučuje vlasnik
  2. verzije: `next` i `eslint-config-next` 16.5.3 umesto 16.5.2 (preporuka), a `mongoose` 9.13.6 kao u spec-u (preporuka; 9.13.7 je objavljen tek 27.12.2026.)
  3. major verzije `@emailjs/browser` 5, `bcryptjs` 3 i nova `sass` 2: ne dirati (preporuka)
  4. `PostForm.jsx` i `Navbar.jsx`: ostaviti (preporuka; malo su preko 200 linija, a sečenje premešta mnogo komentara)
  5. šest nekorišćenih slika: obrisati sve (preporuka; zajedno oko 344 KB, a u 12 je zapisano da ih nijedan drugi sajt ne koristi)
  6. `not-found.js`: komentar „// Time in seconds" se premešta doslovno, zajedno sa brojačem, u novu klijentsku komponentu (preporuka: da)
  7. `not-found.js`: popraviti i povratak na početnu koji se ne gasi (vidi „Uočeno pri učitavanju", stavka 1; preporuka: da)
  8. `src/app/page.js` ima isti dupli import `./globals.css`; ukloniti ga zajedno sa komentarom „// style" iznad njega, koji bi ostao bez koda (nije u spec-u; preporuka: da)
- Odluke vlasnika (28.12.2026.): sve po predlogu, svih 8 stavki iznad. Za rešenje naizmeničnog otvaranja i dalje se pita posebno, pre koda
- Provereno (28.12.2026.):
  1. dev baza: 6 korisnika, produkciona: 2 korisnika; nijedan email sa velikim slovima ili razmacima, nijedan sukob. Migracija nije potrebna
  2. najnovije verzije: `next` i `eslint-config-next` 16.5.3, `mongoose` 9.13.7, `eslint` 10.17.0, `eslint-config-prettier` 10.2.0, `prettier` 3.10.3, `sass` 1.109.0 (postoji i major 2.3.0), `vitest` 5.1.2
  3. Next 16.5.2 zatvara 8 advisory-ja (5 High, 3 Medium, objavljeni 15.12.2026.) koji važe i za naš 16.4.6, a `npm audit` ih još ne prijavljuje. Po opisima, sajt nema ono što većina traži (Server Actions, `remotePatterns`, streaming rute, self-hosting, `distDir` u `public/`, Proxy sa uslovom po query-ju). `next/font/google` uz Turbopack koristimo, ali taj propust važi samo za build i traži presretnut saobraćaj
  4. Next 16.5.3 nema novih izmena koje pogađaju sajt (MCP paket, dokumentacija, testovi). U 16.5.0 pri `next dev` može da se promeni blok sa pravilima u `AGENTS.md`; zadržati ga
  5. Mongoose 9.13.5–9.13.7: samo ispravke i performanse
  6. Next 16 `not-found.md`: `not-found` je podrazumevano serverski. Next klijentske komponente iz root `not-found.js` šalje uz svaku stranicu sajta, pa manji klijentski deo pomaže celom sajtu
  7. nijedna od šest slika nema referencu u kodu i skriptama
- Uočeno pri učitavanju (28.12.2026.), iz koda, još nije isprobano:
  1. `not-found.js` pri odlasku sa stranice gasi samo brojač, a ne i `setTimeout`. Ko sa 404 stranice ode npr. na `/contact`, posle 60 s od otvaranja 404 biva prebačen na početnu
  2. naizmenično otvaranje: kad `/api/auth/session` ne odgovori, next-auth to tretira kao da nema sesije, pa dashboard šalje na login, a login na serveru vidi sesiju i vraća nazad. Preusmeravanje na serveru u login-u postoji od 27.11.2026., pa je problem verovatno stariji od feature-a 15
- Urađeno (28.12.2026.):
  1. `normalizeEmail` u `src/utils/GeneralFunctions.js` (sa testovima); koriste je `registerValidation.js`, `api/auth/register/route.js` i `authOptions.js`
  2. paketi: `next` i `eslint-config-next` 16.5.3, `mongoose` 9.13.6, `eslint` 10.17.0, `eslint-config-prettier` 10.2.0, `prettier` 3.10.3, `sass` 1.109.0, `vitest` 5.1.2; `npm audit` čist, a novi `prettier` ne menja nijedan fajl
  3. `not-found.js` je serverski, a brojač je u `src/app/NotFoundCounter.jsx`; pri odlasku sa stranice gasi se i povratak na početnu
  4. `JustLinks.jsx` je serverski i dobija kategoriju kao prop; dupli import `globals.css` je uklonjen iz `not-found.js` i `page.js`
  5. obrisano šest nekorišćenih slika
  6. README, `project-overview.md` i `bitne-stvari.md` usklađeni (email malim slovima)
- Naizmenično otvaranje, ponovljeno u headless Chrome-u na production build-u (28.12.2026.):
  1. kad `/api/auth/session` ne odgovori ili vrati 500, `/dashboard` i `/dashboard/login` se smenjuju bez prestanka (oko 17 promena za 6 s)
  2. isto se dešava i kad je dashboard već otvoren, pa zahtev za sesiju ne uspe pri povratku na tab
  3. postojalo je i pre feature-a 15 (provereno na build-u verzije pre njega)
  4. istekla sesija dok je dashboard otvoren, odjava, „nazad" posle odjave i zastarela sesija u browser-u rade ispravno
- Odluke vlasnika posle ponavljanja problema, obe po predlogu:
  1. dashboard koristi korisnika kog je server već proverio, a na login ide tek kad server potvrdi da sesije nema; bez odgovora ostaje na dashboard-u
  2. novi blok „nextjs-agent-upgrade", koji je `next dev` 16.5.3 sam dodao u `AGENTS.md`, isključen je sa `experimental.agentUpgrade: false` u `next.config.js` i obrisan
- Popravka naizmeničnog otvaranja (29.12.2026.):
  1. `dashboard/page.jsx` prosleđuje korisnika iz serverske sesije, a bez sesije preusmerava na login; `DashboardClient.jsx` pre odlaska na login još jednom pita server (`src/utils/isSessionGone.js`, sa testovima). Komentari su ostali doslovno isti, samo je uvlačenje manje
  2. „Loading User..." se na dashboard-u više ne prikazuje
  3. poznato ograničenje: kad zahtev za sesiju ne uspe, dugme za odjavu se ne vidi dok se stranica ponovo ne učita
  4. provereno u headless Chrome-u na production build-u sa dev bazom: bez odgovora i sa statusom 500 dashboard ostaje otvoren, sa svim postovima i upisanim tekstom u formi; istekla sesija vodi na login; ulogovan korisnik sa login-a ide na dashboard; odjava, „nazad" posle odjave i stara sesija bez `ownerId` rade kao pre
  5. ceo krug posta preko API-ja (pravljenje, lista, izmena, odbijeno odobravanje, brisanje) radi; test post obrisan (18 postova pre i posle)
  6. `lint`, 210 testova, `format:check`, `build` i `check:ssr` prolaze
- Zaobljen blur na karticama projekata (zahtev vlasnika 29.12.2026.):
  1. uzrok: slike projekata imaju zaobljene, providne uglove u samom fajlu (oko 15,8 px na širini kartice), a kartica nije imala CSS zaobljenje, pa je blur bio pravougaonik dok se slika ne učita (početna i tri kategorije portfolija)
  2. popravka: `border-radius: var(--medium-border-radius)` na slici u `cards.module.scss`. `/portfolio`, blog i kontakt su već bili zaobljeni
  3. provereno u headless Chrome-u na početnoj i sve tri kategorije, sa zadržanim slikama: desktop u svetloj i mobilni u tamnoj temi; učitane kartice izgledaju isto. `lint`, 210 testova, `format:check`, `sass:check`, `build` i `check:ssr` prolaze
  4. slika vlasnika u „About me" je silueta bez pozadine, a blur pre nje je bio pravougaonik sa oštrim ivicama. Odluka vlasnika: omekšati ivice blur-a. Rešeno CSS maskom u `about.module.scss`, koja važi samo dok se slika ne učita. Provereno u headless Chrome-u u obe teme (desktop): blur se stapa sa pozadinom, a učitana slika je ista kao pre. `lint`, 210 testova, `format:check`, `sass:check`, `build` i `check:ssr` prolaze
- Review (29.12.2026.): svi ciljevi su ispunjeni; `lint`, 210 testova, `format:check`, `sass:check`, `build`, `check:ssr` i `npm audit` prolaze. Uočeno:
  1. (Low) kad API vrati grešku za listu postova, dashboard umesto greške piše „When you make your first post, it will appear here.", a pri osvežavanju nestane i već prikazana lista. Uzrok je `fetcher` u `DashboardClient.jsx`, koji ne proverava `res.ok`; starije je od ovog feature-a. Isto se sada vidi i kad dashboard ostane otvoren bez podataka o sesiji, pa prijava stvarno istekne. Ponovljeno u headless Chrome-u. Popravljeno po odluci vlasnika (`src/utils/fetchOwnPosts.js`, sa testovima):
     1. kad osvežavanje ne uspe, prikazana lista ostaje; kad lista ne može da se učita, piše „Something went wrong. Your posts were not loaded.", a čim API proradi, lista se sama učita
     2. prozor „Your session has expired. Please log in again." iskače kad je dashboard ostao otvoren bez podataka o sesiji, a prijava je istekla; „All right" vodi na login. U ostalim slučajevima istekla prijava vodi pravo na login, kao i pre, jer bi prozor samo blesnuo
     3. provereno u headless Chrome-u na production build-u sa dev bazom; `lint`, 214 testova, `format:check`, `sass:check`, `build` i `check:ssr` prolaze
  2. ko bi se na produkciji registrovao velikim slovima između provere (28.12.2026.) i puštanja, ne bi mogao da se prijavi. Posle puštanja ponovo prebrojati takve emailove, samo čitanjem i uz odobrenje vlasnika
- Vlasnik je u browser-u proverio prijavu preko Google-a (29.12.2026.): radi
- Provere (28.12.2026.), pre popravke dashboard-a: `lint`, 206 testova, `format:check`, `sass:check`, `build` i `check:ssr` prolaze. Production server na dev bazi: sve stranice i API vraćaju očekivane statuse; registracija sa velikim slovima, zauzet nalog (409), prijava drugačijim slovima (API i forma u browser-u) i pogrešna lozinka rade; test nalog obrisan (6 korisnika pre i posle). 20 slika ekrana pre i posle (404, početna i tri kategorije, desktop i mobilni, obe teme) razlikuje se samo u cifri brojača. 404: povratak na početnu posle 60 s radi, a ko ode na `/contact`, tamo i ostaje
- Šema baze se ne menja; migracija nije potrebna
- Pre koda pročitati: Next 16 `not-found` (`node_modules/next/dist/docs/`), Next 16.5 i Mongoose release notes
- Vitest u ovom okruženju pada sa „Cannot read properties of undefined (reading 'config')" kad je cwd `d:\` (malo slovo); iz `D:\` prolazi — okruženje, ne kod
- Testiranje:
  1. Vitest: normalizacija email-a
  2. ručno na dev bazi: registracija sa velikim slovima u email-u, prijava istim email-om sa drugačijim velikim slovima, poruka za zauzet nalog, prijava preko Google-a
  3. posle paketa: ceo sajt na dev bazi (blog, post, dashboard, prijava), `npm audit`
  4. nepostojeća adresa (brojač, povratak na početnu posle 60 s) i portfolio kategorije (aktivno dugme) izgledaju i rade isto kao pre
  5. dashboard i login: bez odgovora sa `/api/auth/session` nema naizmeničnog otvaranja; istek sesije, prijava (email i Google) i odjava rade kao pre
  6. `npm run lint`, `npm run test`, `npm run format:check`, `npm run build`, `npm run check:ssr` prolaze; `npm run sass:check` ako se menjaju stilovi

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

### Thursday, 24.12.2026. | 13:24 — Zaštita i serverske sitnice

Otvorena registracija više ne može lako da popuni bazu. Jedan nalog može da ima najviše tri posta na čekanju, a svi nalozi zajedno najviše trideset, jer jedan čovek može da napravi više naloga. Preko limita server odbija nov post i vraća poruku koja kaže razlog, a dashboard je prikazuje u prozoru preko forme, pa upisani tekst ostaje. Kad se neki post obriše ili odobri, može da se napravi nov. Vlasnik sajta nema limit. Tekstove poruka i brojeve je odobrio vlasnik. Ostaje jedno poznato ograničenje: više zahteva poslatih u istom trenutku može da pređe limit, ali se svi sledeći odbijaju.

Dashboard bez prijave sada već na serveru vodi na stranicu za prijavu, sa pravim statusom za preusmeravanje. Preusmeravanje u samoj stranici to ne bi moglo, jer server zbog prikaza učitavanja prvo pošalje uspešan status, pa je provera u posebnom fajlu koji se izvršava pre stranice. Javni API svoje odgovore sada označava kao JSON. Sajt šalje i četiri osnovna bezbednosna header-a, a prikazivanje sajta unutar drugih sajtova je zabranjeno, jer ga vlasnik nigde ne koristi. Stroža pravila o tome odakle stranica sme da učita skripte nisu uvedena, jer bi tražila da se sve stranice prave pri svakoj poseti.

Verzija Node.js-a je upisana u projekat kao 24. Prvobitno planirani zapis bi na Vercel-u izabrao noviju verziju 26, što je otkriveno u dokumentaciji pre izmene. Lint, testovi, provera stilova i formata, production build i provera serverskog HTML-a prolaze. Limiti, preusmeravanje i header-i su provereni na production serveru sa dev bazom, uz privremene test naloge koji su obrisani, a vlasnik je u browser-u proverio svoj nalog bez limita, prijavu i odjavu. Usput je uočeno da se dashboard i prijava mogu naizmenično otvarati ako browser ne dobije podatke o sesiji; to je zapisano za feature sa email-om, paketima i pravilima projekta.

### Friday, 25.12.2026. | 19:43 — Brzina bloga

Stranica bloga više ne nosi slike svih kartica u sebi. Svaka slika sada ima svoju adresu, sajt je umanjuje na veličinu kartice, a slike dalje od ekrana učitavaju se tek pri skrolovanju. Slike i dalje stoje u bazi, bez promene šeme i bez migracije. Na lokalnom production serveru sa dev bazom od 18 postova stranica je pala sa oko 5,5 MB na oko 137 KB, a njeno učitavanje sa oko jedne sekunde na oko 0,15 sekundi. Slike svih kartica zajedno su pale sa oko 2 MB na oko 190 KB. Po odluci vlasnika i javni API umesto slike vraća njenu adresu, a dashboard nije menjan.

U adresi slike je vreme poslednje izmene posta, pa posle izmene kartica odmah pokazuje novu sliku. Slika posta na čekanju, nepostojećeg posta i pogrešne verzije ne može da se otvori. U pregledu koda je otkriveno da bi dodavanjem parametara u adresu neko mogao da troši besplatan mesečni broj umanjenih slika, pa je verzija premeštena u samu putanju, a svaki dodatni parametar se odbija. Talas koji se vidi dok se slika ne učita sada je u plavoj boji sajta i ima meku ivicu, po želji vlasnika.

Potvrđeno je da je baza u Frankfurtu, a funkcije sajta su radile u SAD, pa je vlasnik na Vercel-u izabrao Frankfurt. To važi od sledećeg deploy-a, a vremena sa živog sajta pre izmene su zapisana za poređenje. Paginacija bloga se ne uvodi, osim ako merenja posle puštanja u produkciju pokažu da treba. Nepostojeći post ostaje kakav jeste, skriven od pretraživača. Lint, testovi, provera stilova i formata, production build i provera serverskog HTML-a prolaze, ceo tok sa slikama je proveren privremenim test nalogom koji je obrisan, a vlasnik je pregledao blog lokalno. Na Vercel-u slike još nisu proverene, pa ih vlasnik gleda na preview adresi pre spajanja u glavnu granu.

Istog dana je brzina bloga puštena u produkciju. Provera živog sajta potvrdila je da funkcije rade iz Frankfurta, da se slike svih 16 postova prikazuju i da se pogrešne adrese slika odbijaju. Stranica bloga se učitava za oko 0,2 do 0,4 sekunde, a pre je trajalo oko 1,3, i sa kompresijom šalje oko 15 KB umesto oko 1,5 MB. Učitavanje jednog posta je palo sa oko 0,6 na oko 0,3 sekunde. Najsporiji odgovor, pri prvom zahtevu, trajao je oko 2,2 sekunde, a pre izmene oko 5.

### Tuesday, 29.12.2026. | 01:03 — Email, paketi i pravila projekta

Email se pri registraciji i prijavi više ne razlikuje po velikim i malim slovima, ni po razmacima na krajevima, pa jedna adresa uvek znači jedan nalog. Pre izmene su, uz odobrenje vlasnika i samo čitanjem, provereni nalozi u obe baze. Nijedan nije imao velika slova, pa migracija nije bila potrebna. Next.js, paket za bazu i razvojni alati podignuti su na novije verzije u okviru istih major verzija. Nova verzija Next-a zatvara osam objavljenih propusta koje provera zavisnosti još nije prijavljivala. Nove major verzije tri paketa po odluci vlasnika nisu dirane.

Stranica za nepostojeću adresu i dugmad kategorija u portfoliju sada se prave na serveru, a u browser-u radi samo brojač. Usput je ispravljena greška zbog koje je posetilac, i kad ode sa stranice za nepostojeću adresu, posle jednog minuta bio prebačen na početnu. Po odluci vlasnika obrisano je šest nekorišćenih slika, a dve komponente koje su malo preko 200 linija ostaju kakve jesu.

Dashboard i prijava se više ne otvaraju naizmenično kad browser ne dobije podatke o sesiji. Problem je ponovljen i pokazalo se da je postojao i ranije. Dashboard sada koristi korisnika kog je server već proverio, a na prijavu ide tek kad server potvrdi da sesije nema, pa upisani tekst u formi ostaje. Ostaje jedno poznato ograničenje: posle neuspelog zahteva za sesiju dugme za odjavu se ne vidi dok se stranica ponovo ne učita. U pregledu koda je otkriveno i da lista postova u dashboard-u krije grešku i izgleda kao da korisnik nema postova. Sada prikazani postovi ostaju kad osvežavanje ne uspe, a kad lista ne može da se učita, piše poruka koju je vlasnik odobrio.

Na zahtev vlasnika, mutna slika koja se vidi pre učitavanja kartica projekata sada ima iste zaobljene uglove kao i sama slika, a ispred slike vlasnika u sekciji o meni ima meke ivice i stapa se sa pozadinom. Isključeno je i da Next sam upisuje uputstva o novim verzijama u pravila projekta. Lint, testovi, provera stilova i formata, production build i provera serverskog HTML-a prolaze. Prijava, dashboard, blog i portfolio provereni su na production serveru sa dev bazom, uz test nalog i test post koji su obrisani, a vlasnik je proverio prijavu preko Google-a. Posle puštanja u produkciju treba još jednom prebrojati emailove sa velikim slovima, za slučaj da se neko u međuvremenu tako registrovao.
