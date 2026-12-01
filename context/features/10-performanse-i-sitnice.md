# 10 — Performanse i sitnice

## Pregled

Faza 4, fajl 4/4 — kraj plana. Blog stranice čitaju bazu direktno umesto preko HTTP-a ka sopstvenom API-ju, lista bloga ne vuče ceo sadržaj i drugu sliku svakog posta, Mongo konekcija se kešira i ispravljaju se sitnice iz audita.

## Zahtevi

- **Funkcije za podatke** u `src/utils/` (npr. `postsData.js`), zajedničke za API rute i server stranice: lista odobrenih, jedan post po slug-u, moji postovi, postovi na čekanju. API rute postaju tanki omotači oko njih.
- **Server stranice bez HTTP-a**: `src/app/blog/page.jsx` i `src/app/blog/[slug]/page.jsx` pozivaju te funkcije direktno. Dashboard (client) i dalje ide preko API-ja. Ako `BASE_API_URL` / `NEXT_PUBLIC_NAME_OF_LINK` posle toga nigde ne treba → pitati vlasnika pre uklanjanja (i iz `.env.example`, uz podsetnik za Vercel).
- **Lista bloga — samo potrebna polja**: za `/blog` iz baze samo ono što kartica prikazuje (`_id`, `title`, `slug`, `image`, `description1`, `createdAt`), bez `content1/2`, `headline1/2`, `description2` i `imagesecond`.
- **Mongo konekcija**: `src/utils/db.js` kešira konekciju u globalnoj promenljivoj, da se na serverless-u ne otvara nova pri svakom pozivu. Modeli: `mongoose.models.Post || mongoose.model(...)` umesto `mongoose.models = {}` — uz te linije stoje komentari, pa pitati vlasnika pre izmene.
- **`className` bez `undefined` i `false`**: `ImageCard` (`additionalClass` kad nije prosleđen) i Navbar (`&&` uslovi unutar template string-a) — spajanje klasa bez praznih vrednosti.
- **Navbar logout**: `router.asPath` ne postoji u App Router-u — koristiti `pathname` koji komponenta već ima.
- **Poruke ispod formi za login i registraciju** (odluka vlasnika 26.11.2026., iz 04): sada su goli tekst (`{errorMessage}` u `LoginClient.jsx`, `{error}` u `RegisterClient.jsx`) i teško se uočavaju. Treba da budu bold, crvene i malo većeg fonta: nova CSS varijabla za crvenu u `globals.css` (`:root` i `.dark`), `<p>` sa klasom i stil u oba `page.module.scss` (+ regenerisan `.css`). Tačne boje i veličinu fonta vlasnik potvrđuje pre upisa.
- **`SlugCard` u zajedničke komponente** (odluka vlasnika 27.11.2026., iz 05): sada je u `src/app/blog/[slug]/SlugCard.jsx`, a uvoze ga stranica posta i `PendingPostCard` u `src/components/PageComponents/dashboard/PendingPosts/`. Zajednička komponenta tako zavisi od fajla koji pripada jednoj stranici, a obično je obrnuto. Premestiti `SlugCard.jsx` u `src/components/UIComponents/Cards/` (kao `BlogsCard`), a njegove stilove (`.top`, `.info`, `.desc`, `.author`, `.username` ako postoji, `.imageContainer`, `.content` i njihove media query delove) iz `src/app/blog/[slug]/page.module.scss` u novi `SlugCard.module.scss` (+ regenerisan `.css`); u `page.module.scss` ostaje samo ono što koristi sama stranica (`.blogTitle`). Uz kod idu i svi komentari, doslovno i na istom mestu (npr. `// function for break text into parts`, `// Add 1 for the space`, `// Get rid of extra 4px height on parent element of image`) — pokazati vlasniku diff komentara pre commit-a. Ažurirati import-e u `blog/[slug]/page.jsx` i `PendingPostCard.jsx`. Ništa ne sme da ostane duplirano (ni stari fajl, ni iste klase u dva SCSS fajla), izgled bloga i admin pregleda ostaje isti, `npm run sass:check` prolazi.
- **`layout.js`**: `<Scroll />` iz `<html>` u `<body>`; import `ThemeProvider` preko `@/` aliasa kao ostali (ako je posle 07 i dalje relativan).
- **`AboutText.jsx` i `Line.jsx` kao server komponente** (odluka vlasnika 29.11.2026., iz 07): posle 07 temu rešava CSS, pa nijedna od njih više nema hook-ove ni event handler-e, a i dalje imaju `"use client"`. Ukloniti `"use client"` iz obe. `AboutText` uvozi `About.jsx`, koji nema `"use client"`, pa `AboutText` posle toga zaista postaje serverski. `Line` uvozi `Technologies.jsx`, koji je klijentski (`useState` za „Show more/less"), pa bi `Line` i dalje bio deo klijentskog koda; da bi bio serverski, potrebno je izdvojiti klijentski deo `Technologies`-a ili `Line` proslediti kao `children`/prop iz serverskog roditelja. Taj deo pitati vlasnika pre izmene. Izgled ostaje isti, a `npm run check:ssr` prolazi.
- Pre početka proći kroz audit iz History-ja i proveriti šta je već rešeno u ranijim feature-ima; ništa van ove liste bez pitanja.

## Napomene

- Stranice već imaju svoj `<main>`, pa se `<main>` ne dodaje u layout.
- Slike postova ostaju base64 u bazi (odluka vlasnika); izbor polja samo smanjuje koliko se vuče za listu.
- Podsetnik iz 08: ako još nije urađeno posle feature-a 09, kad vlasnik pusti `develop` u `master` i prođe deploy, proverava link sajta u OG alatu (npr. LinkedIn Post Inspector) i prijavljuje `https://miroslavjovic.com/sitemap.xml` u Google Search Console. Claude Code ga vodi klik po klik.

## Testiranje

1. Veličina HTML-a za `/blog` pre i posle (npr. `curl -s -o /dev/null -w '%{size_download}\n' http://localhost:3000/blog`), upisana u History
2. Blog lista, post, dashboard (moji, na čekanju), pravljenje, izmena, odobravanje i brisanje rade kao pre
3. U izgrađenom HTML-u nijedan `class` atribut ne sadrži reč `undefined` ni `false`
4. Logout sa dashboard-a vodi na početnu
5. Posle premeštanja `SlugCard`-a: `/blog/<slug>` i „Show full post" u admin sekciji izgledaju kao pre; `grep` po `src/` ne nalazi `app/blog/[slug]/SlugCard` ni dupliranu klasu `.imageContainer`/`.content` u dva SCSS fajla
6. Vitest za nove funkcije sa logikom
7. `npm run lint`, `npm run test`, `npm run build`, `npm run sass:check`, `npm run check:ssr` prolaze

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
