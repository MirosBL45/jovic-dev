# 17 — Email, paketi i pravila projekta

## Pregled

Treća popravka posle završnog audita (14). Email se pri registraciji i prijavi više ne razlikuje po velikim i malim slovima, paketi se podižu na novije patch i minor verzije, a dve komponente prelaze na serversku podelu po pravilu vlasnika. Vlasnik odlučuje i o šest nekorišćenih slika u `public/`.

## Zahtevi

1. **Email bez razlike u velikim i malim slovima** (nalaz 3, Low):
   1. stanje: registracija čuva email kako je upisan (samo `trim`), a login (`authOptions.js`) traži tačno isti string, bez `trim`-a. Isti email sa drugačijim velikim slovima je drugi nalog, a prijava ne uspeva ako se slova razlikuju;
   2. registracija i login: `trim` + mala slova, u jednoj zajedničkoj funkciji u `src/utils/` (sa testovima), da browser i server ne mogu da se raziđu;
   3. pre izmene pročitati `users` u dev bazi, a u produkcionoj uz odobrenje vlasnika: da li postoje emailovi sa velikim slovima i da li bi posle prebacivanja u mala slova dva naloga imala isti email. Rezultat u Notes, pa odluka (vidi Otvoreno).
2. **Paketi, patch i minor** (nalaz 17, Low), stanje 16.12.2026.:
   1. `next` i `eslint-config-next` 16.4.6 → 16.5.2 (tačne verzije u `package.json`);
   2. `mongoose` 9.13.4 → 9.13.6 (tačna verzija);
   3. razvojni: `eslint` 10.17.0, `eslint-config-prettier` 10.2.0, `prettier` 3.10.3, `sass` 1.109.0, `vitest` 5.1.2;
   4. pre podizanja pročitati release notes za Next 16.5 i Mongoose 9.13.5–9.13.6; posle podizanja `npm audit`. Bez `npm audit fix --force`;
   5. ako novi `prettier` drugačije formatira fajlove, to ide u isti feature tek posle pitanja vlasnika.
3. **Pravila projekta** (nalazi 10–12, Low):
   1. `src/app/not-found.js` je ceo `'use client'` zbog brojača i preusmeravanja na početnu posle 60 s. Tekst i slika mogu biti serverski, a brojač u posebnoj klijentskoj komponenti. Izmena premešta kod uz komentar „// Time in seconds" → pitati pre izmene. Uz to, fajl uvozi `./globals.css`, koji je već u root layout-u, pa se dupli import uklanja (proveriti da izgled stranice ostaje isti);
   2. `src/app/portfolio/[category]/JustLinks.jsx` je klijentski samo zbog `usePathname`, a kategorija je već u `params` stranice. Kategorija se prosleđuje kao prop, a komponenta postaje serverska; izgled i aktivno dugme ostaju isti;
   3. preko 200 linija: `PostForm.jsx` (220) i `Navbar.jsx` (214). Odluka vlasnika (vidi Otvoreno).
4. **Nekorišćene slike u `public/`** (nalaz 15, Info), samo odluka vlasnika, vidi Otvoreno.
5. **Dashboard i login se naizmenično otvaraju** (uočeno u review-u feature-a 15, 24.12.2026., Low):
   1. stanje: ako je cookie za prijavu ispravan, a browser ne dobije podatke o sesiji (npr. `/api/auth/session` ne odgovori), `DashboardClient.jsx` šalje na login, a `login/page.jsx` na serveru vidi sesiju i vraća na dashboard, i tako bez prestanka. `src/proxy.js` tu propušta zahtev, jer je cookie ispravan;
   2. izazvano je samo veštački, na production build-u: prijava kroz `fetch` u već otvorenoj stranici, bez ponovnog učitavanja (oko 20 preusmeravanja za 5 s). Prijava u drugom tabu ne pravi problem;
   3. prvo ponoviti problem (npr. blokirati `/api/auth/session` u DevTools-u) i proveriti da li je postojao i pre feature-a 15, pa predložiti rešenje vlasniku pre koda;
   4. posle popravke i dalje mora da radi: istek sesije dok je dashboard otvoren vodi na login, a ulogovan korisnik koji otvori login ide pravo na dashboard, bez prikaza prazne forme.

## Otvoreno za potvrdu na startu

1. **Email**: ako u bazama postoje emailovi sa velikim slovima, kako dalje?
   1. migraciona skripta koja ih prebacuje u mala slova (backup produkcije, dev, produkcija uz odobrenje), ako nema sukoba;
   2. ili login traži email bez obzira na velika i mala slova (bez migracije), a novi nalozi se čuvaju malim slovima.
   Ako bi dva naloga imala isti email, vlasnik odlučuje šta sa njima.
2. **Major verzije**: `@emailjs/browser` 4.4.1 → 5.0.3 i `bcryptjs` 2.4.3 → 3.0.3. Predlog: ne dirati bez razloga; ako se ipak rade, prvo pročitati migration notes (za `bcryptjs` proveriti da postojeći hash-evi lozinki i dalje rade).
3. **`PostForm.jsx` i `Navbar.jsx`**: seći na manje delove ili ostaviti? Sečenje premešta kod uz komentare → pitati za svaki komentar.
4. **Šest nekorišćenih slika u `public/`**, bez ijedne reference u kodu (16.12.2026.):
   1. `public/favico-logo-96-Miroslav-Jovic-Frontend-Developer.ico`
   2. `public/hero.svg`
   3. `public/homePage/about/dark-Miroslav-Jovic-Frontend-Developer.webp`
   4. `public/logo-96-Miroslav-Jovic-Frontend-Developer.png`
   5. `public/small-logo-Miroslav-Jovic-Frontend-Developer-48.png`
   6. `public/small-logo-Miroslav-Jovic-Frontend-Developer.png`

   U feature-u 12 su preimenovane i ostavljene. Ako ih ne koristi nijedan drugi sajt (sajt služi i kao potpis u drugim projektima), mogu da se obrišu; vlasnik bira koje. Pre brisanja ponovo proveriti da ih kod ne koristi.

## Napomene

1. Pre koda pročitati aktuelnu dokumentaciju za sve što se menja (Next 16 `not-found`, Context7 za Next i Mongoose release notes).
2. Šema baze se ne menja; migracija samo ako vlasnik izabere opciju 1.1.
3. Nalazi su u feature fajlu 14 (poglavlje Nalazi), brojevi 3, 10, 11, 12, 15 i 17. Zahtev 5 nije iz audita, nego iz review-a feature-a 15.

## Testiranje

1. Vitest za normalizaciju email-a.
2. Ručno na dev bazi: registracija sa velikim slovima u email-u, prijava istim email-om sa drugačijim velikim slovima, poruka za zauzet nalog; prijava preko Google-a.
3. Posle paketa: ceo sajt na dev bazi (blog, post, dashboard, prijava), `npm audit`.
4. Stranica za nepostojeću adresu (brojač i povratak na početnu posle 60 s) i portfolio kategorije (aktivno dugme) izgledaju i rade isto kao pre.
5. Dashboard i login: bez odgovora sa `/api/auth/session` nema naizmeničnog otvaranja; istek sesije, prijava (email i Google) i odjava rade kao pre.
6. `npm run lint`, `npm run test`, `npm run format:check`, `npm run build`, `npm run check:ssr` prolaze; `npm run sass:check` ako se menjaju stilovi.

## Reference

- @context/project-overview.md
- @context/coding-standards.md
- @context/current-feature.md (History)
- @context/features/14-zavrsni-audit-done.md
- @context/features/12-slike-pregled-koda-i-kraj-plana-done.md
