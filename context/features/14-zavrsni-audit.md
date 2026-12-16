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
8. **Otvorene stavke iz ranijih feature-a**: proći kroz History i Notes i proveriti da li je zatvoreno sve što je zapisano „za kasnije". Poznato: nepostojeći post vraća status 200 (od 10, čeka odluku vlasnika).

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
