# 15 — Zaštita i serverske sitnice

## Pregled

Prva popravka posle završnog audita (14). Ograničava se broj postova na čekanju po nalogu, da otvorena registracija ne bi mogla da popuni bazu. Uz to idu sitne serverske popravke iz audita: preusmeravanje sa dashboard-a na serveru, JSON `content-type` u API-ju, `engines` u `package.json` i osnovni security header-i.

## Zahtevi

1. **Limit postova na čekanju** (nalaz 1, Medium):
   1. problem: registracija je otvorena, a broj postova po nalogu nije ograničen. Jedan post ima do oko 2,8 MB (dve slike po 1 MB kao base64), a M0 cluster od 512 MB dele produkcija i dev. Jedan nalog sa oko 180 postova na čekanju može da popuni cluster;
   2. `POST /api/posts`: ako nalog nije admin i već ima N postova na čekanju (`approved: false`), server vraća grešku (status predložiti vlasniku, npr. 429 ili 403) i post se ne upisuje. Admin nema limit;
   3. pravilo je čista funkcija u `src/utils/postPermissions.js` (ili novom fajlu pored njega), sa testovima; brojanje je upit u bazi (`countDocuments` po `ownerId` i `approved: false`);
   4. dashboard prikazuje poruku servera ispod forme, kao i ostale greške (postojeći obrazac `readErrorMessage`);
   5. ponašanje M0 cluster-a kad se popuni (blokiranje upisa) proveriti u Atlas dokumentaciji i ukratko zapisati u Notes.
2. **`/dashboard` bez prijave** (nalaz 4, Low): `src/app/dashboard/page.jsx` već čita sesiju na serveru; bez sesije → `redirect("/dashboard/login")` na serveru, kao što stranica za prijavu preusmerava ulogovanog korisnika. Preusmeravanje u `DashboardClient.jsx` ostaje, za istek sesije dok je stranica otvorena. Proveriti da `/dashboard` bez prijave vraća 307 ka `/dashboard/login`.
3. **JSON `content-type`** (nalaz 5, Low): `GET /api/posts` (`route.js:46`) i `GET /api/posts/[slug]` (`[slug]/route.js:32`) vraćaju `text/plain` jer koriste `new NextResponse(JSON.stringify(...))`. Zameniti sa `NextResponse.json(...)`; telo odgovora ostaje isto. Proveriti da dashboard i blog i dalje rade.
4. **`engines`** (nalaz 19, Low): `package.json` dobija `"engines": { "node": ">=20.19.0" }`, kako README već navodi (zahtev Mongoose 9). Proveriti u Vercel dokumentaciji da `engines` ne menja izabranu verziju Node-a na Vercel-u (sada 24).
5. **Security header-i** (nalaz 2, Low): sada stiže samo HSTS (od Vercel-a). U `next.config.js` dodati `headers()` za sve rute:
   1. `X-Content-Type-Options: nosniff`;
   2. `Referrer-Policy: strict-origin-when-cross-origin`;
   3. `X-Frame-Options: DENY` (ili `SAMEORIGIN`), osim ako vlasnik negde ugrađuje sajt u `iframe`;
   4. `Permissions-Policy` koji gasi kameru, mikrofon i lokaciju.
   `next.config.js` ima zakomentarisan kod i dva objekta (`nextConfig` i `module.exports`); `headers()` ide u objekat koji se izvozi, a zakomentarisani kod se ne dira.

## Otvoreno za potvrdu na startu

1. Koliko postova na čekanju sme jedan nalog da ima (predlog: 3)?
2. Tačan tekst poruke kad je limit dostignut (Claude Code predlaže, vlasnik odobrava) i status odgovora.
3. Da li uvesti i ukupan limit postova na čekanju za sve naloge zajedno (npr. 30), jer jedan čovek može da napravi više naloga?
4. Da li se sajt negde ugrađuje u `iframe` (zbog `X-Frame-Options`)? Objasiti o čemu je reč i na šta se konkretno misli i dati primer
5. CSP (`Content-Security-Policy`): ne uvodi se u ovom feature-u, osim ako vlasnik to izričito traži (traži dozvole za EmailJS i inline skriptu `next-themes`, pa je to poseban posao). Objasiti o čemu je reč i na šta se konkretno misli i dati primer

## Napomene

1. Pre koda pročitati aktuelnu dokumentaciju: Next 16 `headers()` i `redirect` (u `node_modules/next/dist/docs/`), Mongoose `countDocuments`, Vercel za `engines`.
2. Šema baze se ne menja i nema migracije.
3. Nalazi su u feature fajlu 14 (poglavlje Nalazi), brojevi 1, 2, 4, 5 i 19.

## Testiranje

1. Vitest za pravilo limita (ispod limita, na limitu, admin bez limita, nalog bez sesije).
2. Ručno na dev bazi: test nalog pravi postove do limita, sledeći dobija poruku; admin pravi post bez limita; posle brisanja posta na čekanju opet može da se napravi novi.
3. `curl`: `/dashboard` bez prijave → 307 ka `/dashboard/login`; `GET /api/posts` → `content-type: application/json`; header-i iz zahteva 5 na `/`, `/blog` i `/api/posts`.
4. `npm run lint`, `npm run test`, `npm run build`, `npm run check:ssr` prolaze; `npm run sass:check` ako se menjaju stilovi.

## Reference

- @context/project-overview.md
- @context/coding-standards.md
- @context/current-feature.md (History)
- @context/features/14-zavrsni-audit-done.md
