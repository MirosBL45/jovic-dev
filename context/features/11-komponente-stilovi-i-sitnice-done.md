# 11 — Komponente, stilovi i sitnice

## Pregled

Faza 4, fajl 5/6. Ispravljaju se sitnice iz audita i sprovode odluke vlasnika iz ranijih feature-a: komponente, stilovi formi, premeštanje `SlugCard`-a, `layout.js`, `AboutText` kao server komponenta i adresa sajta na OG slici.

## Zahtevi

- **`className` bez `undefined` i `false`**: `ImageCard` (`additionalClass` kad nije prosleđen) i Navbar (`&&` uslovi unutar template string-a) — spajanje klasa bez praznih vrednosti.
- **Navbar logout**: `router.asPath` ne postoji u App Router-u — koristiti `pathname` koji komponenta već ima.
- **Poruke ispod formi za login i registraciju** (odluka vlasnika 26.11.2026., iz 04): sada su goli tekst (`{errorMessage}` u `LoginClient.jsx`, `{error}` u `RegisterClient.jsx`) i teško se uočavaju. Treba da budu bold, crvene i malo većeg fonta: nova CSS varijabla za crvenu u `globals.css` (`:root` i `.dark`), `<p>` sa klasom i stil u oba `page.module.scss` (+ regenerisan `.css`). Tačne boje i veličinu fonta vlasnik potvrđuje pre upisa.
- **`SlugCard` u zajedničke komponente** (odluka vlasnika 27.11.2026., iz 05): sada je u `src/app/blog/[slug]/SlugCard.jsx`, a uvoze ga stranica posta i `PendingPostCard` u `src/components/PageComponents/dashboard/PendingPosts/`. Zajednička komponenta tako zavisi od fajla koji pripada jednoj stranici, a obično je obrnuto. Premestiti `SlugCard.jsx` u `src/components/UIComponents/Cards/` (kao `BlogsCard`), a njegove stilove (`.top`, `.info`, `.desc`, `.author`, `.username` ako postoji, `.imageContainer`, `.content` i njihove media query delove) iz `src/app/blog/[slug]/page.module.scss` u novi `SlugCard.module.scss` (+ regenerisan `.css`); u `page.module.scss` ostaje samo ono što koristi sama stranica (`.blogTitle`). Uz kod idu i svi komentari, doslovno i na istom mestu (npr. `// function for break text into parts`, `// Add 1 for the space`, `// Get rid of extra 4px height on parent element of image`) — pokazati vlasniku diff komentara pre commit-a. Ažurirati import-e u `blog/[slug]/page.jsx` i `PendingPostCard.jsx`. Ništa ne sme da ostane duplirano (ni stari fajl, ni iste klase u dva SCSS fajla), izgled bloga i admin pregleda ostaje isti, `npm run sass:check` prolazi.
- **`layout.js`**: `<Scroll />` iz `<html>` u `<body>`; import `ThemeProvider` preko `@/` aliasa kao ostali (ako je posle 07 i dalje relativan).
- **`AboutText.jsx` kao server komponenta** (odluka vlasnika 29.11.2026., iz 07): posle 07 temu rešava CSS, pa `AboutText` više nema hook-ove ni event handler-e, a i dalje ima `"use client"`. Ukloniti `"use client"`. `AboutText` uvozi `About.jsx`, koji nema `"use client"`, pa `AboutText` posle toga zaista postaje serverski. `Line.jsx` ima isti problem, ali se radi u 12 zajedno sa `Technologies.jsx` (odluka vlasnika 02.12.2026.). Izgled ostaje isti, a `npm run check:ssr` prolazi.
- **Adresa sajta na OG slici** (odluka vlasnika 01.12.2026., iz 09): u `src/app/opengraph-image.js` je „miroslavjovic.com" 30 px sa `opacity: 0.6`, pa se na umanjenoj slici u LinkedIn feed-u slabo vidi. Ukloniti `opacity` (puna boja `TEXT`) i povećati font na ~36–40 px; tamna pozadina i ostatak slike ostaju isti. Vlasnik gleda sliku lokalno na `/opengraph-image` i potvrđuje veličinu pre commit-a. Ako ni posle toga nije zadovoljan, pravi sliku u Figmi, a u projekat ide statički `opengraph-image.png` (dogovor iz 08). Posle deploy-a ponovo proveriti link u LinkedIn Post Inspector-u (osvežava keš za nove objave)
- Pre početka proći kroz audit iz History-ja i proveriti šta je već rešeno u ranijim feature-ima; ništa van ove liste bez pitanja.

## Napomene

- Stranice već imaju svoj `<main>`, pa se `<main>` ne dodaje u layout.

## Testiranje

1. U izgrađenom HTML-u nijedan `class` atribut ne sadrži reč `undefined` ni `false`
2. Logout sa dashboard-a vodi na početnu
3. Posle premeštanja `SlugCard`-a: `/blog/<slug>` i „Show full post" u admin sekciji izgledaju kao pre; `grep` po `src/` ne nalazi `app/blog/[slug]/SlugCard` ni dupliranu klasu `.imageContainer`/`.content` u dva SCSS fajla
4. Vitest za nove funkcije sa logikom
5. `npm run lint`, `npm run test`, `npm run build`, `npm run sass:check`, `npm run check:ssr` prolaze

## Reference

- @context/project-overview.md
- @context/current-feature.md (History — audit od 04.11.2026.)
