# Current Feature: 16 — Brzina bloga

## Status

<!-- Not Started|In Progress|Completed -->

Completed

## Goals

<!-- Goals & requirements -->

- **Brzina učitavanja cele blog stranice** (zahtev 0): loader se vrti predugo. Razmotriti ceo feature i paginaciju (6 ili 9 postova po stranici) i predložiti optimalno rešenje. Paginacija se ovde ne uvodi; ako se vlasnik saglasi, pravi se `16-a-paginacija-bloga.md` sa opisom izmena (što više serverskog, klijentsko samo u posebnoj komponenti)
- **Region Vercel funkcija** (nalaz 8, Medium), bez izmene koda:
  1. potvrditi region cluster-a (potvrđeno, vidi Notes)
  2. vlasnik na Vercel-u prebacuje Function Region sa `iad1` na `fra1`, uz korake klik po klik; važi od sledećeg deploy-a
  3. izmeriti pre i posle na produkciji: TTFB i ukupno vreme za `/blog` i jedan post (3 merenja posle jednog „buđenja")
- **Slike kartica bloga** (nalaz 7, Medium), slike ostaju u bazi:
  1. nova ruta, npr. `GET /api/posts/[slug]/image`: čita samo prvu sliku odobrenog posta i vraća je kao pravu sliku (`Content-Type` iz data URL-a, telo dekodovano iz base64), sa dugim `Cache-Control`; neodobren ili nepostojeći post → 404
  2. lista bloga (`getPublicPosts`, `BLOG_LIST_FIELDS`) umesto `image` čita `updatedAt`; kartica dobija adresu slike sa `?v=<updatedAt>`, da izmena slike ne ostane u cache-u
  3. `BlogsCard.jsx` → `ImageCard.jsx` prosleđuje tu adresu `next/image`-u sa ispravnim `sizes`; putanja se dozvoljava kroz `images.localPatterns` u `next.config.js`; siva pozadina sa talasom svetla ostaje dok se slika ne učita
  4. izmeriti pre i posle: veličina HTML-a `/blog` i vreme
- **Nepostojeći post** (nalaz 9, Low): samo odluka vlasnika

## Notes

<!-- Any extra notes -->

- Druga popravka posle audita 14; spec: `context/features/16-brzina-bloga.md`, nalazi: `context/features/14-zavrsni-audit-done.md` (brojevi 7, 8 i 9)
- Otvoreno za potvrdu na startu (odgovori idu ovde, kao Odluke vlasnika):
  1. nepostojeći post (vraća 200 umesto 404, ali ima `noindex`): ostaviti (preporuka), Proxy sa jednim upitom više po otvaranju posta, ili ukloniti spinner iznad posta
  2. javni `GET /api/posts`: umesto `image` vraća adresu slike, kao lista bloga (preporuka: da; sajt ga sam ne koristi, dashboard zove samo `?mine=1` i `?pending=1`)
  3. dashboard (`OwnPosts.jsx`, `PendingPostCard.jsx`) se ne dira u ovom feature-u (preporuka)
  4. paginacija: da li se pravi `16-a-paginacija-bloga.md` (vidi „Predlog za paginaciju")
  5. zaštita adrese slike (vidi „Uočeno pri učitavanju", stavka 1)
- Merenja pre izmena (25.12.2026., živi sajt, `x-vercel-id: fra1::iad1`):
  1. `/blog`: buđenje TTFB 2,36 s, ukupno 5,11 s; zatim TTFB 0,31 / 0,39 / 0,53 s, ukupno 1,34 / 1,38 / 1,31 s; oko 1.533.500 B sa gzip-om
  2. `/blog/dark-mode`: TTFB 0,32–0,39 s, ukupno 0,58–0,70 s; 36 KB sa gzip-om
  3. `/api/posts`: prvi zahtev 4,96 s, zatim 1,31–1,52 s; oko 762 KB sa gzip-om
  4. 16 postova, prve slike zajedno oko 1 MB (base64); jedna je 426 KB (`future-of-frontend-development`), jedna 146 KB, ostale 8–67 KB
- Provereno (25.12.2026.):
  1. region cluster-a, pročitan iz dev baze (`hello`, isti cluster kao produkcija): AWS `EU_CENTRAL_1`, Frankfurt. Zahtev 1 ostaje, a vlasnik ne mora da proverava u Atlas UI
  2. Vercel: Hobby sme da izabere bilo koji jedan region; Project → Settings → Functions → Function Regions; važi od sledećeg deploy-a
  3. Vercel Hobby, slike: 5K transformacija, 300K cache read, 100K cache write mesečno; preko limita nove slike dobijaju 402, a već optimizovane rade dalje
  4. Next 16.4.6 (`image.md`, `server/config.js`): bez `localPatterns` query u adresi slike nije dozvoljen. Kad se `localPatterns` navede, ostale lokalne putanje se blokiraju, a statički import-i se dozvoljavaju sami; slike sajta su statički import-i, pa ih to ne pogađa. `search` traži tačnu vrednost, pa za promenljivi `?v=` mora da se izostavi
  5. trajanje optimizovane slike je veće od `minimumCacheTTL` (4 sata) i `Cache-Control`-a izvorne slike, pa je dug `Cache-Control` na ruti dovoljan
- Uočeno pri učitavanju (25.12.2026.):
  1. bez `search` svako može da traži istu sliku sa izmišljenim `?v=` i tako troši 5K transformacija mesečno. Predlog: ruta vraća 404 ako `v` nije tačan `updatedAt` posta, pa se takva slika ne optimizuje
  2. odobravanje menja `updatedAt`, pa se adresa slike promeni i bez nove slike; bezopasno, jedna optimizacija više
  3. prvi put svaka slika traži poseban upit ka bazi; posle toga stiže iz cache-a
- Predlog za paginaciju: ne sada. Posle izmene slika lista nosi samo tekst kartica, a browser učitava samo slike koje su blizu ekrana, što je ono što bi paginacija donela. Uz 16 postova i otprilike jedan nov na tri meseca, vraća se tek ako merenja posle izmena pokažu da treba; `16-a` tada opisuje serversku paginaciju kroz `?page=`
- Odluke vlasnika (25.12.2026.), sve po predlogu:
  1. nepostojeći post ostaje kako jeste (status 200 uz `noindex`)
  2. javni `GET /api/posts` umesto slike vraća njenu adresu
  3. dashboard se ne dira
  4. paginacija se odlaže do merenja posle izmena; `16-a` se sada ne pravi
  5. ruta za sliku vraća 404 kad verzija u adresi nije tačna
- Urađeno (25.12.2026.):
  1. `src/utils/postImage.js` (`getPostImageUrl`, `readImageVersion`, `parseImageDataUrl`), `getPublicPostImage` u `postsData.js`, ruta `GET /api/posts/[slug]/image/[version]`, `images.localPatterns` u `next.config.js`
  2. `getPublicPosts` umesto slike vraća njenu adresu u istom polju `image`, pa `BlogsCard.jsx` i `ImageCard.jsx` nisu menjani. Verzija u adresi je `updatedAt` u milisekundama
  3. ruta prihvata samo tačnu putanju, a Next bez ijednog parametra: i vodeća nula ili drugačije zapisan slug daju 404, jer bi se inače ista slika optimizovala iznova
  4. `Cache-Control` je 31 dan (`immutable`), a ne duže, da slika obrisanog posta ne ostane predugo u cache-u
  5. `sizes` nije menjan: za uobičajene ekrane već bira ispravnu veličinu (384 px, a 750 px na 2x), a deli ga i portfolio
  6. README, `coding-standards.md`, `project-overview.md` i `bitne-stvari.md` usklađeni
- Merenja lokalno, production build na dev bazi (18 postova), pre → posle:
  1. HTML `/blog`: 5.461.111 B → 137.202 B; sa gzip-om 3.874.275 B → 20.115 B
  2. ukupno vreme `/blog` (3 merenja posle buđenja): 0,81–1,06 s → 0,12–0,15 s
  3. slike svih kartica: 2.006.677 B → 187.654 B (širina 384 px), a van ekrana se učitavaju tek pri skrolovanju
- Provere (25.12.2026.): `lint`, 206 testova u 20 fajlova, `format:check`, `build` i `check:ssr` prolaze. Production server na dev bazi, privremeni test nalog (obrisan, baza ista kao pre: 18 postova, 6 korisnika): sve slike rade; post na čekanju, izmenjen, nepostojeći i pogrešna verzija 404; posle izmene slike i odobravanja kartica pokazuje novu sliku. Headless Chrome: blog u obe teme, siva pozadina pre učitavanja, slike na `/`, `/portfolio`, `/portfolio/websites`, `/blog/dark-mode` i `/contact`, bez grešaka u konzoli
- Talas svetla dok se slika ne učita je plav (`#0a66c2`, poluprovidan, u obe teme) umesto sivog, na karticama bloga i na stranici posta (odluka vlasnika 25.12.2026.)
- Vlasnik je pregledao blog lokalno i na Vercel-u prebacio Function Region na `fra1` (25.12.2026.); važi od sledećeg deploy-a. Ostaju merenja na produkciji posle deploy-a
- Review (25.12.2026.): `lint`, 206 testova, `format:check`, `sass:check` i `check:ssr` prolaze. Nalaz, Low: ruta ne vidi interne parametre Next-a (`nxtP...`, `nxtI...`, `nextInternalLocale`), jer ih Next ukloni pre nje, pa `?v=...&nxtPabc=1` lokalno daje 200 i novu optimizaciju iste slike; odluka 5 zato nije u potpunosti ispunjena. Popravljeno istog dana, po odluci vlasnika: verzija je u putanji (`/api/posts/[slug]/image/[version]`), a `localPatterns` ima `search: ""`, pa Next odbija svaki query (400) pre optimizacije. Sve provere ponovljene i prolaze (204 testa, dev baza, headless Chrome)
- Pre spajanja u `master` pogledati `/blog` na Preview adresi: slike kroz rutu su do sada proverene samo na lokalnom serveru, ne na Vercel-u
- Bez promene šeme baze i bez migracije. Opcija 1 (umanjena kopija `thumbnail` u bazi) ostaje samo podsetnik. GIF se ne optimizuje
- Posle izmena uskladiti rečenicu o base64 slikama u `coding-standards.md` (Images) i `project-overview.md` (rute)
- Pre koda pročitati: `next/image` i Route Handler-i u Next 16 (`node_modules/next/dist/docs/`)
- Vitest u ovom okruženju pada sa „Cannot read properties of undefined (reading 'config')" kad je cwd `d:\` (malo slovo); iz `D:\` prolazi — okruženje, ne kod
- Testiranje:
  1. Vitest: čitanje data URL-a (tip i telo), adresa slike sa verzijom, polja liste bloga
  2. ručno na dev bazi: blog lista u oba moda teme, siva pozadina pre učitavanja, izmena slike posta → kartica pokazuje novu sliku, neodobren i nepostojeći post na adresi slike → 404
  3. merenja pre i posle (region i slike), upisana ovde
  4. `npm run lint`, `npm run test`, `npm run build`, `npm run check:ssr` prolaze; `npm run sass:check` ako se menjaju stilovi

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
