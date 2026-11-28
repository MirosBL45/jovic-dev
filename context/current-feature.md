# Current Feature: 06 — Izmena posta (Update)

## Status

<!-- Not Started|In Progress|Completed -->

Completed

## Goals

<!-- Goals & requirements -->

- Blog dobija Update, pa je CRUD kompletan; menja samo vlasnik posta (`ownerId`), admin ne menja tuđe postove (on ih odobrava ili briše)
- Pravilo „ko sme da menja" kao čista funkcija u `src/utils/postPermissions.js` (npr. `canEditPost`), sa testom
- `PUT /api/posts/[slug]`: bez sesije 401; post ne postoji 404; nije vlasnik 403
- Ista polja i ista validacija kao pri pravljenju (`postValidation.js`); slike su pri izmeni opcione — ako nisu poslate, ostaju postojeće, ako jesu, važi limit od 1 MB
- `slug`, `ownerId`, `username` i `createdAt` se ne menjaju; `slug` iz body-ja se ignoriše
- Posle izmene `approved = true` ako je autor admin, inače `false` — post ne-admina nestaje sa javnog bloga dok ga vlasnik ponovo ne odobri (samo jedna verzija posta)
- Dashboard: dugme „Edit" na svakom svom postu
- Ista forma služi za izmenu: naslov „Edit Post" umesto „Add New Post", popunjena postojećim vrednostima, prikazane trenutne slike, slug zaključan, dugme „Save changes" (dok se čuva „Saving changes..."), dugme „Cancel" vraća formu u režim pravljenja
- Novi klijentski delovi (dugme „Edit", režim izmene) kao posebne komponente, po pravilu server/klijent
- Provera `res.ok`, greške i Popup-ovi isto kao kod pravljenja
- Posle izmene ne-admina: oznaka „Awaiting approval" i EmailJS obaveštenje vlasniku, sa naznakom u poruci da je u pitanju izmena (`pendingPostEmail.js`)
- Admin sekcija: izmenjen post se pojavljuje među postovima na čekanju sa naznakom da je izmenjen
- Vitest: ko sme da menja, koja polja se prihvataju, `approved` posle izmene, opcione slike
- Ručni test (dev baza): test korisnik menja svoj odobren post → nestaje sa `/blog`, ima oznaku čekanja, vlasniku stiže mejl, posle odobrenja je na `/blog` nova verzija sa istim slug-om; izmena bez novih slika zadržava stare; `fetch` PUT na tuđi post iz konzole → 403; vlasnik menja svoj post → izmena odmah na `/blog`
- `npm run lint`, `npm run test` i `npm run build` prolaze

## Notes

<!-- Any extra notes -->

- Odluke vlasnika (04.11.2026.): izmena ne-admina čeka novo odobrenje; slug se ne menja posle kreiranja; izmenjen post nestaje sa javnog bloga dok ga vlasnik ponovo ne odobri, bez čuvanja dve verzije; tekstovi „Edit", „Edit Post", „Save changes", „Saving changes...", „Cancel"
- Iz spec-a: ako izdvajanje forme iz `DashboardClient.jsx` u posebnu komponentu znači premeštanje postojećih komentara → pitati vlasnika pre toga
- Odluka vlasnika (28.11.2026.): forma se izdvaja u posebnu komponentu koja služi i za pravljenje i za izmenu; `DashboardClient.jsx` sme da se iseče na manje komponente, a postojeći komentari se premeštaju uz svoj kod, uz nove komentare gde je potrebno
- Odobreni tekstovi (28.11.2026.): 403 „You can only edit your own posts.", neuspela izmena „Something went wrong. Your changes were not saved.", naznaka u admin sekciji „Edited", naslov mejla „Blog: edited post awaiting approval"
- `DashboardClient.jsx` ima 471 liniju; forma je nekontrolisana (`e.target[i].value`), oba file input-a imaju `required`, a `areAllFieldsFilled` proverava sva polja osim dugmeta, uključujući i file input-e — u režimu izmene prazan file input ne sme da znači „nije popunjeno"
- `validatePost` traži obe slike i `slug`; za izmenu treba varijanta bez `slug`-a i sa opcionim slikama, u istom modulu, da browser i server dele pravila
- Lista `?mine=1` već vraća cele postove sa slikama, pa forma može da se popuni bez novog zahteva
- Oznaka „izmenjen" u admin sekciji može da se izvede iz `updatedAt > createdAt`: migracija iz 05 je išla preko native driver-a (ne pomera `updatedAt`), a odobravanje pomera `updatedAt`, ali odobren post nije na čekanju; post na čekanju ima `updatedAt > createdAt` samo ako je izmenjen — bez promene šeme i bez migracije
- Blog stranice čitaju sa `cache: "no-store"`, pa je izmena admina odmah vidljiva na `/blog`
- Implementacija (28.11.2026.): `DashboardClient.jsx` je isečen na `OwnPosts`, `PostForm` (+ `PostFormPart`, `useSavePost`) i `PostImageInput`, a stilovi su podeljeni po komponentama bez promene pravila. Postojeći komentari su premešteni doslovno; dva ista komentara „check file size" iz dve iste funkcije za sliku su sada jedan, jer je i funkcija jedna
- „Cancel" stoji pre „Save changes", jer `handleSubmit` uzima sva polja osim poslednjeg elementa forme (dugme za slanje); `ClickButton` je dobio opcioni `type`, pa „Cancel" ne šalje formu
- Klik na „Edit" skroluje do naslova forme (na telefonu je lista ispod forme)
- `PUT` proverava 404 i 403 pre validacije, pa `fetch` na tuđi post iz konzole uvek daje 403
- Posle review-a (28.11.2026.): `PUT` vraća 404 i kad je post obrisan između provere vlasnika i upisa (`matchedCount === 0`)
- Ručni test vlasnika (28.11.2026.): izmena test korisnika (oznaka čekanja, nestaje sa `/blog`, mejl, stare slike ostaju), „Edited" i odobrenje u admin sekciji, izmena admina odmah na `/blog`, „Cancel", pravljenje novog posta; `fetch` PUT iz konzole: tuđi post 403, svoj post sa praznim body-jem 400
- Iz 02: u dev bazi postoji test korisnik `imgtest210028`
- Iz 01: lokalni build sa `$env:NEXT_PUBLIC_NAME_OF_LINK = 'https://jovic-dev.vercel.app'; npm run build` (do feature-a 10)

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
