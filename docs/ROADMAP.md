# Hoot — Roadmap

Plan izvedbe od praznog foldera do `v1.0.0`. Specifikacija je u [PRD.md](PRD.md), dizajn u [design/](design/README.md), ručna podešavanja servisa u [SETUP.md](SETUP.md). Sprintovi 0–23 prate redoslijed iz PRD sekcije „Roadmap i odluke"; poslije svakog sprinta app radi i deployan je. Do 2. nov 2026 rad je bio podijeljen u etape (1–12 sa podetapama 10b–11e); tabela [Stare oznake etapa](#stare-oznake-etapa) prevodi oznake iz migracija, git historije i tagova.

## Konvencije

**Ime.** App se zove **Hoot**: repo `hoot`, PWA manifest `name: "Hoot"`, `<title>`, Cloudflare projekat `hoot` → `hoot-5ig.pages.dev`. Radni naziv `study-planner` iz PRD-a se ne koristi.

**Branching: `main` / `dev` / feature grane.**
- `main` = produkcija (Cloudflare production deploy). Zaštićen: samo PR iz `dev` (release) ili `hotfix/*`, CI mora proći, bez force pusha.
- `dev` = integracija (Cloudflare preview alias `dev.hoot-5ig.pages.dev`). Zaštićen: samo PR, CI mora proći. Default branch na GitHubu.
- Feature grane se granaju iz `dev` i vraćaju u `dev`: `feat/<slug>`, `fix/<slug>`, `chore/<slug>`, `docs/<slug>`. Squash merge, grana se briše.
- Release: na kraju sprinta PR `dev → main` (merge commit, ne squash), pa tag na `main`.
- Hotfix: `hotfix/<slug>` iz `main` → PR u `main`, zatim `main` mergeati nazad u `dev`.

**Commitovi i PR-ovi.** Na engleskom, Conventional Commits (`feat(subjects): add exam presets`), bez `Co-Authored-By` trailera. PR naslov u istom formatu, opis: Summary / Screenshots / Test plan.

**Verzije.** Tag `v0.<sprint>.0` nakon svakog sprinta od Sprinta 17, `v1.0.0` nakon Sprinta 23. Tagovi do `v0.10.6` (Sprint 16) su po starim etapama, vidi tabelu ispod. Naslov GitHub Releasea je `<tag> — Sprint N: <naziv>` (i za stare tagove, od 2. nov 2026). GitHub Release sa kratkim changelogom.

**Issues.** Jedan Milestone po sprintu, issue po feature-u iz PRD tabele. Labeli: `feat`, `bug`, `chore`, `ai`, `db`, `design`.

**Okruženja.**
- Lokalno: `npx supabase start` + `npm run dev`.
- `dev` i feature grane: Cloudflare preview URL-ovi. Dijele produkcijski Supabase (free tier = 2 projekta), ili drugi projekat `hoot-staging` ako treba izolacija.
- Produkcija: `main` → `hoot-5ig.pages.dev`.

**Definition of Done (svaki sprint).**
- Lint, typecheck, testovi i build zeleni u CI.
- Nema hardkodiranog teksta; svi stringovi u `bs.json` i `en.json`.
- Ekrani odgovaraju mockupima na 390 px; preview provjeren na telefonu.
- Migracije primijenjene (`db push`), `src/types/database.ts` regenerisan.
- Release PR `dev → main` mergean i tag postavljen.

---

## Sprint 0 — Repo i alati

- [x] `git init`, `.gitignore` (node_modules, dist, `.env*`, `supabase/.temp`), `.editorconfig`, `.nvmrc` (Node 24 LTS), kratki `README.md` (EN)
- [x] Prvi commit na `main`: `docs/`, `CLAUDE.md` (jedini direktni commit na `main`)
- [x] GitHub repo `hoot` (privatan), push `main`
- [x] `git checkout -b dev`, push, `dev` kao default branch
- [x] Branch protection na `main` i `dev` (ruleset `protect-main-dev`: PR obavezan, bez force pusha i brisanja)
- [x] PR template (`.github/pull_request_template.md`), issue templates, labeli, Milestones 0–10
- [x] Nalozi: Supabase (projekat `hoot`, ref `lpyyatqzvrvqgcmwiqfr`, Frankfurt), Cloudflare
- [ ] **Anthropic: nedostaje kartica.** Treba dopuniti kredit, postaviti mjesečni limit i napraviti **workspace** API ključ (`sk-ant-api03-…`, ne `sk-ant-usr-…`). Za sad se koristi Gemini free tier (Sprint 6); Anthropic tek kad bude kartice. Ključevi nikad u repou ni u chatu.

> **Lozinka baze** (Supabase DB password) čuva se samo u password manageru. CLI je za `link` / `db push` ne traži (koristi `supabase login`); treba kasnije kao GitHub secret `SUPABASE_DB_PASSWORD` za `backup.yml`. Nikad u repo ili `.env` fajl.

## Sprint 1 — Temelj (`feat/foundation`)

- [x] Kostur prema PRD „Kostur za prvi dan": Vite React-TS, Tailwind v4 (`@tailwindcss/vite`), shadcn/ui, React Router, TanStack Query, Zustand, RHF + Zod, date-fns
- [x] oxlint (Vite default) + Prettier, strict `tsconfig`, aliasi `@/` → `src/` i `@shared/` → `supabase/functions/_shared/`
- [x] Skripte `dev`, `build`, `lint`, `typecheck`, `test`, `format`, `db:types`
- [x] Dizajn tokeni iz `docs/design/README.md` u `src/index.css` `@theme` (boje, Outfit, radiusi)
- [x] `AppShell`: donja navigacija (Danas, Plan, Predmeti, Napredak; Satnica je tab unutar Plana), urez i plutajuće timer dugme; prazni tab ekrani
- [x] i18n: `react-i18next`, `src/locales/bs.json` + `en.json`, date-fns lokali, izbor jezika pamti `profiles.locale`
- [x] PWA: `vite-plugin-pwa`, manifest „Hoot", ikone, offline shell
- [x] Supabase: `supabase init`, `supabase/migrations/0001_init.sql` iz PRD-a + dopune (vidi „Otvorena pitanja"), `seed.sql`
- [x] `supabase link`, `db push`, `gen types` → `src/types/database.ts`
- [x] Auth: ekran Prijava (`Prijava.dc.html`), magic link + unos koda iz emaila (za instaliranu PWA), `RequireAuth` guard, odjava u Postavkama
- [x] Maskota: `<Mascot pose size />` (`docs/design/MASCOT.md`) na Prijavi, praznom „Danas" (DanasPrazno) i praznoj Satnici
- [x] CI `.github/workflows/ci.yml`: install → lint → format check → typecheck → vitest → build, na PR prema `dev`/`main` i push na `dev`/`main`
- [x] CI kao obavezan status check u rulesetu `protect-main-dev`
- [x] `.github/workflows/keepalive.yml` — zove RPC `keepalive()` (anon nema pristup tabelama)
- [x] GitHub Secrets za keepalive: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`
- [x] Cloudflare Pages projekat `hoot`: production branch `main`, preview za ostale, env `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`
- [x] Supabase Auth URL Configuration (vidi [SETUP.md](SETUP.md#1-supabase))
- [x] Kreiran vlastiti nalog, pa isključene nove registracije
- **DoD:** login magic linkom radi na `hoot-5ig.pages.dev` (u browseru; login u instaliranoj PWA dolazi sa Resend SMTP-om u Sprintu 2), bs/en se mijenja i pamti, PWA se instalira kao „Hoot", CI zelen → `v0.1.0`

## Sprint 2 — Predmeti, ispiti, rokovi, kalendar

- [x] Resend SMTP + šablon emaila sa kodom, da login radi u instaliranoj PWA ([SETUP.md](SETUP.md#3-resend-smtp-kod-za-prijavu-u-emailu))
- [x] Ime korisnika: `profiles.display_name` se sad uzima iz dijela emaila prije `@`. Dodati pitanje „Kako da te zovem?" pri prvom ulasku i izmjenu imena u Postavkama (profilna kartica)
- [x] Predmeti (lista), NoviPredmet (naziv, boja, preset ispita, datum i format; < 30 s), Predmet (detalji)
- [x] Migracija `0002_subjects_and_profile.sql` (prioritet, režim, „samo ako zatreba“, okvirni datum, `profiles.name_confirmed_at`), regenerisan `database.ts`
- [x] Prioritet 1–5 i režim redovno/kampanja: sklopljeno „Napredno“ na NoviPredmet (defaulti 3 / redovno), čipovi + izmjena na Predmetu, ručni start kampanje. Efekat na plan dolazi u Sprintu 9
- [x] CRUD ispita i rokova (procjena sati opcionalna); ispit „samo ako zatreba“ i „okvirni datum“
- [x] Okvirni datum kao raspon (najranije – najkasnije, migracija `0003_exam_date_range.sql`); plan cilja najraniji dan, kalendar označava raspon
- [x] Plan tab: mjesečni kalendar ispita i rokova (vlastita mreža sa date-fns, kao mockup; FullCalendar izbačen iz stacka) + rokovi bez predmeta
- [x] Query hookovi po featureu (`src/features/subjects/api.ts`), optimistični update
- [x] Testovi: Zod šeme formi (uključujući prioritet, režim, okvirni datum), preset → lista ispita (integralni i popravni su „samo ako zatreba“)
- **DoD** ✓ → `v0.2.0`

## Sprint 3 — Izvori i jedinice ručno

- [x] Izvor (tipovi knjiga/skripta/pitanja/prezentacije/ostalo), lista jedinica, podjedinice
- [x] Ručni unos „jedna linija po jedinici" — parser u `src/lib/` + testovi (isti parser kasnije koristi AI uvoz)
- [x] Jedinica: level, markdown bilješke (`react-markdown` + `remark-math` + `rehype-katex`), odgovor (pitanja), kartice, teme ručno
- [x] `src/lib/progress/` — formule progresa jedinice, izvora, predmeta, ispita + testovi
- [x] `src/lib/estimates/` — heuristika po tipu, AI množitelj težine, korekcija ocjenom + testovi
- [x] ObimIspita ručno (`assessment_units`, `assigned_by = 'user'`)
- [x] Arhivirane jedinice (prikaz i vraćanje)
- [x] Migracija `0004_sources_and_scope.sql` (`sources.measure`, `assessment_units.included` pomjeren iz Sprinta 6), regenerisan `database.ts`
- [x] Danas: kartica „Znaš li?“ — jedna istražena činjenica o učenju dnevno, sa izvorom (link). Isključena nakon Sprinta 7 (`SHOW_FACT_CARD` u `TodayPage.tsx`) da Danas ne bude pretrpan; kod i činjenice ostaju
- **DoD** → `v0.3.0`

Odluke Sprinta 3: statusi 0–3 se do Sprinta 7 biraju ručno; „Uredi sadržaj“ koristi isti parser i merge po `label` kao kasniji AI uvoz; tip „Ostalo“ mjeri stranice (kao knjiga) ili jedinice sa minutama po jedinici koje korisnik upiše; obim ispita nudi svaki ispit bez „cijelo gradivo“, „Sve“ i „Ne ulazi“.

## Sprint 4 — Akademski kalendar, raspored nastave i dostupnost

- [x] Migracija `0005_calendar_and_lectures.sql` (`academic_periods`, `lecture_logs`, `profiles.lecture_pace_days`, `availability_exceptions.lecture_log_id`, `timetable_entries.period_id`, `assessments.exam_period_id`), regenerisan `database.ts`
- [x] `src/lib/day.ts`: granica dana (04:00, timezone), lokalni datumi + testovi; `factOfDay()` koristi lokalni dan iz `day.ts`
- [x] `src/lib/schedule/`: period na datum, sedmica nastave, termini po datumu (period nastave, parne/neparne sedmice od početka nastave, bez neradnih dana), zauzeto ±15 min, neto dostupnost dana i sedmice + testovi
- [x] Akademski kalendar (ručno): periodi nastave, sedmice parcijalnih, ispitni rokovi (redovni/popravni), neradni dani; ulaz iz Postavki i Rasporeda
- [x] Danas: „7. sedmica nastave“ / „Sedmica parcijalnih“ / „Ispitni rok · …“ / „Neradni dan · …“ ispod datuma
- [x] ExamSheet: „Datum još nije objavljen“ → izbor roka iz akademskog kalendara (raspon roka = raspon ispita, prijedlog po tipu ispita); na NoviPredmet „Datumi još nisu poznati?“ uzme rokove za sve ispite bez datuma
- [x] Raspored: ručni unos termina (sheet), tipovi, parne/neparne sedmice, period nastave iz akademskog kalendara; „Uslikaj raspored“ tek u Sprintu 11
- [x] Dostupnost: sedmična pravila + izuzeci po danu (zauzeta cijeli dan / od–do, dodatno slobodno), snimanje odmah; ulaz iz Plana i Postavki
- [x] Kalendar: Mjesec / Dan (sedmica izbačena nakon pregleda); nastava u listi dana i na vremenskoj osi (dnevni prikaz po inspiraciji: traka dana + vremenska osa)
- [x] DokleSmoStigli sheet: tab po izvoru, jedinica „do ovdje“, bilješka, „Nastava otkazana“ (pravi izuzetak dostupnosti), „Preskoči“
- [x] Kartica „Dokle ste stigli?“ na Danas nakon završenog predavanja (do kraja dana); ručni unos sa datumom na Predmetu
- [x] `src/lib/pace/`: pređene jedinice, zaostatak u minutama, pravila prijedloga (prag > 2 predavanja ili > 4 h) + testovi
- [x] Kartica „Predavanja“ na Predmetu (na predavanju / ti / kasniš) + upozorenje sa akcijama koje ne traže scheduler
- [x] Dorada nakon prvog pregleda: migracija `0006_availability_days.sql` (ispitni periodi sa podtipom `partial`, default dostupnost 06–24, `profiles.daily_cap_min`, `availability_days`, `availability_rules.over_classes`)
- [x] Dostupnost: sedmica sa datumima + vremenska osa, šablon i dnevni maksimum po danu u sedmici, izmjena „samo ovaj dan“ / „svaki“, upozorenje i „Učim umjesto nastave“
- [x] Kalendar: tačkice aktivnosti u traci dana, detalji termina na tap, dugme „Raspored“ u Planu, `?date=` prečice
- [x] Zaostatak u mjeri izvora (str., pitanja…) sa vremenom sitno; bolji tok između ekrana (predmet ↔ termini ↔ kalendar ↔ akademski kalendar)
- **DoD** ✓ → `v0.4.0`

Odluke Sprinta 4: raspored važi za jedan period nastave iz akademskog kalendara, 1. sedmica nastave je neparna; akademski kalendar nema datume konkretnih ispita (oni dolaze uvozom u Sprintu 6); neradni dan znači samo da nema nastave; „Dokle ste stigli?“ samo nakon predavanja, kartica do kraja dana; nastava nema tačkice u mjesečnoj mreži; nastava blokira tačno svoje vrijeme (bez ±15 min); dostupnost se snima odmah (dugme „Sačuvaj i preračunaj“ iz mockupa otpada dok nema schedulera).

## Sprint 5 — Bodovi i ocjene

Specifikacija: PRD „Bodovi, skala ocjena i projekcija ocjene“.

- [x] Mockup [`design/BodoviOcjene.html`](design/BodoviOcjene.html) (6 ekrana: kartica „Bodovi i ocjena“, ispiti sa rezultatom i popravnim, polja bodova u ExamSheetu, sheet Rezultat, sheet Skala ocjena, Napredak → Ocjene) — odobren
- [x] Migracija `0007_grades.sql` (`assessments.points_max` umjesto `weight_pct`, `points_unit`, `pass_min_pct`, `entry_min_points`, `retake_of`, `result_annulled`; bodovi na `deadlines`; `subjects.points_total`, `grade_scale`, `target_grade`), regenerisan `database.ts`
- [x] `src/lib/grades/`: doprinos stavke, zadnji izlazak, popravni i integralni, pragovi (stavka, ukupno, uslov za izlazak), skala, projekcija „imam / treba / nedostižno“ + testovi (i `fast-check`: doprinos nikad ne prelazi maksimum)
- [x] ExamSheet i DeadlineSheet: bodovi ili %, prag, uslov za izlazak; popravni vezan za ispit i ugniježđen ispod njega
- [x] Sheet Rezultat: unos u bodovima ili %, automatski `passed`, „Poništi rezultat“ (odricanje) aktivira popravni
- [x] Kartica „Bodovi i ocjena“ na Predmetu + sheet Skala ocjena + željena ocjena
- [x] Napredak: kratak pregled bodova i ocjena po predmetima
- **DoD** ✓ → `v0.5.0`

## Sprint 6 — AI temelj, uvoz i dokumenti

Specifikacija: PRD „AI uvoz, dokumenti i asistent“. Provajder za sad: Gemini free tier ([SETUP.md](SETUP.md#4-gemini-ai-za-sad)).

- [x] Mockup [`design/SovaAgent.html`](design/SovaAgent.html) (traka sa sovom na Danas, razgovor sa citatom, „Daj sovi dokument“, prijedlog uvoza kao kartica, offline, prazno stanje; varijanta za sve tabove za kasnije) — odobren
- [x] Historija razgovora u bazi (`0010_owl_chats.sql`), novi razgovor na svaki ulaz sa Danas, ekran Historija; prompt caching (redoslijed za implicitni cache, eksplicitni `cachedContents` / `cache_control` gdje je dostupan, `ai_runs.cached_tokens`)
- [x] Sova na Danas: traka na dnu (prijedlozi; oblačić sa savjetom tek sa strategistom u Sprintu 17), razgovor preko cijelog ekrana, + → „Daj sovi dokument“; uvoz i pitanja o dokumentima idu kroz nju. Plutajuća sova na ostalim tabovima (7B) kasnije

- [x] `supabase/functions/_shared/`: `llm.ts`, `providers/gemini.ts` (`responseJsonSchema` iz `z.toJSONSchema()`), `providers/anthropic.ts` (`zodOutputFormat()` + `messages.parse()`), `schemas.ts` (bez rekurzivnih šema), `prices.ts`, `cors.ts`
- [x] Logiranje u `ai_runs`, rate limit 30 poziva/dan, jedan retry na Zod grešku; `LLM_PROVIDER`, `LLM_MODEL` (`gemini-3.5-flash-lite`), `LLM_FALLBACK_MODEL` (`gemini-2.5-flash`), `GEMINI_API_KEY` kao Supabase secrets; Gemini 503 se ponovi jednom, 429/503 prelazi na rezervni model
- [x] Migracija `0008_ai_documents.sql` (pgvector, `documents`, `document_chunks`, novi `ai_task`), regenerisan `database.ts`
- [x] `src/lib/image.ts` (1600 px, `browser-image-compression`), upload u `uploads/<user_id>/`; PDF ide direktno
- [x] Ekran „Uvezi“ (pregled iz razgovora sa sovom): tekst / slika / PDF → `parse-document` (jedan poziv i za „Pogodi sama“) → pregled novo / izmijenjeno → spašavanje; uparivanje predmeta (`fuse.js`)
- [x] Dokumenti fakulteta (Postavke → Dokumenti): lista, upload kroz sovu, odlomci + embeddings (`gte-small`), RPC pretrage, `answer` sa citatima (dokument, stranica)
- [x] `evals/` sa `promptfoo`: fiksni primjeri kalendara i rasporeda ispita
- [x] AI dugmad onemogućena offline i bez ključa (poruka)
- **DoD** ✓ → `v0.6.0`

## Sprint 7 — Timer i sesije

- [x] Maskota: `timer` 84 px u sheetu „Šta učiš sad?", `celebrating` 140 px na KrajSesije, `sleeping` 190 px u offline poruci
- [x] Timer dugme → PokreniSesiju (preporučeni blok / drugi blok / slobodna sesija; nastavak aktivne)
- [x] Sesija: segmenti u bazi, pauza/nastavak, „Sad radim na", režimi 25/5, 50/10, slobodno, način učenja
- [x] KrajSesije: težina 1–5 po jedinici, fokus 1–3, refleksija; raspodjela minuta u `session_units`
- [x] Zaboravljen timer (> 3 h) — ispravka kraja
- [x] Migracija `0012_sessions.sql` (`timer_mode`, `planned_minutes`, `sources.measured_sessions`), regenerisan `database.ts`
- [x] Offline: Dexie red u `src/lib/sync/`, klijentski UUID, upsert, retry, last-write-wins po `updated_at`
- [x] Kalibracija (shrinkage, izvor × način, fallback ispod 3 mjerenja) + testovi
- [x] Prije 3 sesije po izvoru: samo predloženo trajanje bloka/sesije, kraj sesije pita „do koje stranice“; prvi prolaz vs ponavljanje iz statusa jedinice (PRD „Prije mjerenja“)
- Odluke (PRD „Timer, pauza i rekalibracija“ → Odluke): 25/5 i 50/10 samo podsjetnik; zaboravljen timer „Da, nastavi“ / „Završila sam u …“; KrajSesije samo „Spasi“ do Sprinta 10; status jedinice automatski „Pročitano“ uz izmjenu tapom
- Ostali upisi (predmeti, ispiti) i dalje idu direktno u Supabase; kroz offline red idu sesije, segmenti, `session_units`, statusi jedinica i kalibracija (premještanje ostalih nije jednostavno jer svaki ekran čita svoj keš, pa ostaje za kasnije)
- [x] Historija sesija: ekran „Sesije“ (Napredak, Predmet), detalj sa izmjenom segmenata, „Uredi ocjene“, brisanje, naknadni unos (`0013_session_origin.sql`, ne ulazi u kalibraciju); kalibracija se preračunava iz svih sesija
- [x] **DoD:** timer preživi zaključan telefon, zatvoren tab i offline → `v0.7.0` (browser e2e: zatvoren tab, vrijeme dok je app zatvorena, offline reload i ponovno otvaranje, sinhronizacija po povratku mreže)

## Sprint 8 — Redizajn Liquid Glass

Novi mockupi u [design/](design/README.md) zamjenjuju stari vizuelni sistem (Outfit, bijele kartice, sova). Redizajn mijenja izgled postojećih ekrana; elementi iz mockupa za funkcije koje još ne postoje (pretraga i notifikacije u zaglavlju, plan i satnica u chatu, prognoza, mapa termina…) dolaze u svom sprintu.

- [x] Mockupi (Liquid Glass) u `docs/design/`, README, CLAUDE.md
- [x] Tokeni u `src/index.css`: boje, font (SF Pro na Apple uređajima, Geist lokalno kao zamjena), pozadina sa gradijentima, `glass` / `glass-strong` / `glass-sheet` / `glass-tint` / `btn-primary` sa padom na neprozirnu karticu bez `backdrop-filter` i uz „smanji prozirnost"
- [x] Navigacija: plutajuća staklena kapsula sa 5 mjesta i oznakama (Danas, Plan, AI, Predmeti, Napredak); timer dugme uklonjeno
- [x] Do schedulera: kartica „Sljedeće" na Danas nudi slobodnu sesiju (Počni → PokreniSesiju), a dok sesija traje vraća u nju; sa Sprintom 9b prikazuje sljedeći blok
- [x] Bez maskote: `Mascot` i `public/mascot/` uklonjeni, prazna stanja su tekst i dugme
- [x] Asistent: traka sove na Danas → AI tab (Chat), „sova" → „asistent" u tekstovima
- [x] Ekrani po mockupima: Prijava, Danas i prazna stanja, Chat / Dokumenti / Prilog / Pregled uvoza, Plan (Mjesec, Dan, termin), Dostupnost, Raspored, Akademski kalendar, Predmeti, Predmet, NoviPredmet, IspitSheet, Bodovi i skala, Izvor, Jedinica, DokleSmoStigli, DodajIzvor → Parsiranje → ObimIspita, PokreniSesiju → Sesija → KrajSesije, Sesije, SesijaDetalj, Napredak, Postavke
- [x] **DoD:** svi postojeći ekrani u novom stilu na 390 px (provjereno sa privremenim test korisnikom) → `v0.7.2`
- Napomena: postojeći ekrani su prešli na novi stil kroz tokene i klase; dijelovi mockupa za funkcije iz kasnijih sprintova (onboarding, plan i satnica, „Cilj“, prognoza, check-in, notifikacije, izvozi u Postavkama) rade se u tim sprintovima po istim mockupima.

## Sprint 9 — Onboarding i scheduler

Specifikacija: PRD „Onboarding“, „Povezani kalendari i integracije“, „Timer, pauza i rekalibracija“ → Predlošci sesije, „Scheduler, replan i AI strategist“. Istraživanje i obrazloženje: [RESEARCH-2026-10.md](RESEARCH-2026-10.md).

**9a — Prije schedulera** (plan bez ovoga radi nad netačnom dostupnošću)

- [x] Mockupi `design/Onboarding*.dc.html` (8 koraka kao stanja jedne komponente, checklist na DanasPrazno), `design/PovezaniKalendari.dc.html` i `design/DodajKalendar.dc.html`, sekcija „Cilj“ na `design/Predmet.dc.html` (dio Liquid Glass mockupa)
- [x] Migracija `0014_onboarding_and_presets.sql` (onboarding polja, ritam, `preferred_slots`, predlošci sesije, `exam_eve_end_min`, `ics_token`, `break_ends_at`, `focus_reasons`, `distractions`, `sources.is_rough`), regenerisan `database.ts`
- [x] Predlošci sesije: Zod šema u `_shared/`, logika značke za niz intervala, dugu pauzu i Flowtime u `src/lib/session/timer.ts` + testovi; izbor u PokreniSesiju, default u Postavkama; Standardno 50/15 default
- [x] KrajSesije: čipovi razloga kad je fokus 1; dugme „Ometena sam“ u sesiji
- [x] Onboarding: koraci 1–8, nastavak sa `onboarding_step`, „Završi kasnije“, checklist na DanasPrazno; zona iz browsera; prijedlog `day_start_min` iz vremena lijeganja; default dostupnost zamijenjena izborom
- [x] Gruba veličina gradiva na NoviPredmet i u onboardingu → privremeni izvor (`is_rough`), zamjena pravim sadržajem arhivira privremeni
- [x] Migracija `0015_calendar_feeds.sql` (`calendar_feeds`, `external_events`), regenerisan `database.ts`
- [x] `sync-calendar` edge funkcija (`ical.js`, RRULE/EXDATE, horizont 120 dana, upsert po `uid`), okidač na otvaranje (≤ 1× u 30 min) i `pg_cron` svaka 3 h; fiksni `.ics` primjeri kao testovi (Google, Outlook, iCloud, Moodle)
- [x] Povezani kalendari: Postavke + korak 2 onboardinga; vrsta „Zauzetost“; cjelodnevni, slobodni i otkazani događaji ne blokiraju; „ignoriši“; „Spremaj samo zauzeto“
- [x] `src/lib/schedule/`: zauzetost iz feedova u neto dostupnosti (kao nastava, „Učim umjesto ovoga“) + testovi; šrafirano na Dostupnosti i u kalendaru sa oznakom izvora
- [x] [SETUP.md](SETUP.md): `pg_cron` za `sync-calendar`

**9b — Scheduler**

- [x] `plan(state)` u `src/lib/scheduler/`: kapacitet (minus nastava, povezani kalendari, izuzeci, ručni blokovi), faktor realizacije ρ i rezerva 0.9, ponavljanja, preostali rad po cilju, buffer, hitnost, limit rasta 1.25×, redoslijed, tipovi blokova, mikro-blokovi za `review`, dijeljenje dugih jedinica, deficit, „zašto ovo danas“
- [x] `placeTimes()` automatski poslije `plan()`: pauze po zadanom predlošku, dužina bloka kao višekratnik intervala, san pred ispit, prior termina iz onboardinga (ocjene termina dolaze u Sprintu 17), uvijek popunjen `planned_start`; Satnica samo prikazuje i pomjera (pomjeren blok postaje ručni)
- [x] `plan()` dopune: težina prioriteta, ciljna pokrivenost (obavezno / opcionalno), ALAP start kampanje + margina (uz ρ), ručni override i „Počni odmah“, privremeno pojačanje prioriteta („Uzmi vrijeme od …“ sa izračunatom razlikom plana), meki rokovi predavanja (redovni režim), „samo ako zatreba“ ispiti, rezanje deficita od najnižeg prioriteta, kapacitet minus ručni blokovi, ciljna pokrivenost iz željene ocjene (PRD „Željena ocjena kao ulaz u plan“), lični faktor brzine u procjenama (PRD „Procjena težine i vremena“ → 5), novi razlozi „zašto ovo danas“
- [x] Testovi: prazna dostupnost, dva ispita isti dan, deficit, propušten dan, buffer, više ispita po predmetu, idempotentnost, start kampanje, ručni start, dvije kampanje u istoj sedmici, rezanje po prioritetu, ciljna pokrivenost, meki rok predavanja, ručni blok preživi replan, faktor realizacije, limit rasta, „Danas ne mogu“, mikro-blokovi, pauze, san pred ispit, zauzetost iz kalendara
- [x] Property testovi (`fast-check`): kapacitet dana se nikad ne prekorači, učenje + pauze stanu u slobodne termine, ručni blokovi se ne mijenjaju, isti ulaz = isti plan i ista satnica
- [x] Migracija `0016_manual_blocks.sql`; ručni blokovi: UrediBlok (dodaj / izmijeni / obriši), izmjena AI bloka ga zaključava, brisanje AI bloka pita „Prebaci“ (vrijeme bloka postaje zauzeto, `availability_exceptions`) / „Izbaci iz plana“ (`assessment_units.included = false`), undo toast, katanac u listi
- [x] Kartice prijedloga (zaostatak sa „Uzmi vrijeme od“ / „Kreni ranije“ / „Dodaj X min dnevno“, deficit, željena ocjena nedostižna, najava kampanje 3 dana prije, ispitni rok → veći maksimum, „Krenimo ispočetka“) na Danas i Predmetu; najviše jedna iznad liste, ostale pod „Još N prijedloga“; jedan tap mijenja ulaz → replan
- [x] Brze akcije: „Danas ne mogu“ (dan zauzet, blokovi `skipped`, undo) i „Imam samo 30 min“ (`pickForTime()` + testovi) na Danas i u PokreniSesiju
- [x] `input_hash` (uz povezane kalendare, ρ i zadani predložak), upis u `plan_runs` / `plan_blocks` / `plan_block_units`
- [x] Okidači replana (debounce 2 s, nikad dok timer radi, prvo otvaranje u danu → „propušteno“, sinhronizacija kalendara)
- [x] Replan sheet: deficit + 3 opcije
- [x] Sekcija „Cilj“ na Predmetu i NoviPredmet → Napredno (PRD „Prioritet i režim učenja“ → Šta korisnik vidi): „Koliko ti je bitan“ sa imenima bez brojeva, željena ocjena premještena iz kartice bodova, usklađivanje na licu mjesta, sitan opis posljedica, čip pojačanja sa ×; „Kad kreće učenje?“ za režim
- [x] Danas ekran (fokus bar, Sljedeći blok, lista, 3 ispita, savjet) i Satnica tab
- [x] Plan u chatu (`design/Chat.dc.html`): pozdrav sa današnjim vremenom, kartice „Danas“ (Počni na sljedećem bloku) i „Uskoro“ iz spašenih blokova, bez AI poziva
- [x] Korak 8 onboardinga: prvi blok za danas iz plana („Pokreni prvi blok“), bez bloka ostaje slobodna sesija
- [x] Dorada poslije e2e (odluke u PRD-u i design README-u): logo sove umjesto avatara, nove ikone i favicon, AI dugme sa staklenom pilulom, AI zatvara i meni, sekcije menija nezavisne (#119); Danas bez treptanja kad nema plana, sljedeći blok i „za X dana“ na ispitima, „+ Predmet“ / „+ Izvor“ u PokreniSesiju (#120); prvi red i mrvice sa ‹ na svim ekranima (#121); jedan kalendar Dan / Mjesec umjesto Kalendar + Satnica (#122); planirana vs slobodna pauza (#123); potvrda ranijeg kraja, „Nastavi ovu sesiju“ / „Počni iznova“ / „Odbaci“ (#124); kašnjenje pomjera ostatak dana (#125); „Imam još vremena“ (#126); dnevna osa skroluje do „sada“ (#128); san pred ispit pri pomjeranju (#129); „Preskoči“ sa „kreni odmah“ i prednošću preskočenog gradiva (#130–#133)
- [x] **DoD** (uz opći DoD): novi korisnik prođe onboarding na telefonu za ~3 min i dobije plan koji poštuje nastavu, povezani Google kalendar i izabrane periode → `v0.8.0` (browser e2e na previewu sa privremenim korisnikom, 390 px: raspored nastave, iCal feed sa zauzetošću (ponavljanje, cjelodnevni i slobodni događaj, prelaz na zimsko vrijeme), periodi jutro + veče bez nedjelje, predmet sa grubom veličinom → plan bez preklapanja sa nastavom i zauzetošću, u periodima i ispod maksimuma; „Danas ne mogu“ + Poništi, „Imam samo“, UrediBlok (izmjena zaključava, novi ručni blok, Prebaci), Replan sheet „Smanji obim“ i plan u chatu na pravoj bazi. Popravke iz testa: #114, #115, #116, #117)

## Sprint 10 — Recall gate, provjera znanja, FSRS i osnovni push

- [x] Web Push temelj: service worker, pretplata, `notify` edge funkcija, `pg_cron`; prvi blok dana i kraj pauze (`break_ends_at`) ([SETUP.md](SETUP.md): VAPID ključevi)
- [x] Nakon čitanja/ponavljanja poglavlja u sesiji odmah ponuditi povezana ispitna pitanja; izvor „Pitanja“ se mjeri uspjehom, ne vremenom (PRD „Izvor Pitanja“)
- [x] RecallGate: ispitna pitanja, bilješke (bez AI za sad), podnaslovi, blurting, kartice; prikaz tačnog odgovora pa ocjena 0–2 (AI izvori dolaze u Sprintu 11; svih 7 izvora je u v1)
- [x] Status „Razumijem“ i „Ponovljeno“ (pitanja: „Znam“) samo kroz recall gate; do Sprinta 7 se biraju ručno
- [x] Migracija `0017_fsrs.sql` (samo aditivno: FSRS kolone na `units` i `cards`, `review_streak`, `review_logs.card_id` + proteklo dana i stabilnost, `review_cap_pct`, `session_units.recall_skipped`) i `0018_push.sql` (`push_subscriptions`, `push_jobs`, prekidači notifikacija), regenerisan `database.ts`
- [x] Poslije release-a `v0.9.0`: `0019_drop_sm2.sql` briše SM-2 kolone (`units.srs_ease`, `srs_interval_days`, `srs_success_count`, `profiles.srs_multiplier`); v0.8.0 ih još čita na dijeljenoj bazi, kod ih od Sprinta 10 ne koristi
- [x] `src/lib/srs/` sa `ts-fsrs`: recall 0/1/2 → Again/Hard/Good, ciljno zadržavanje po prioritetu (+0.03 za poglavlja), `next_review_on`, ograničenje na datum ispita, R na dan ispita ≥ cilj (ponavljanje u bufferu), level 3 nakon 4 uspjeha + testovi
- [x] Kartice kao zasebni FSRS objekti u `review` blokovima; jačina jedinice uključuje kartice
- [x] Jačina znanja R(t) po jedinici, temi, izvoru, predmetu, ispitu (računa se, ne snima) + testovi
- [x] Provjera pročitanog: preskočen gate → provjera za 2 dana; neuspjeh vraća jedinicu u učenje
- [x] `review_logs` (proteklo dana, stabilnost prije/poslije), prelaz na level 2/3, review i recap blokovi u scheduleru, dnevni limit ponavljanja (`review_cap_pct`), prije starta kampanje samo ponavljanja već naučenog
- [x] ProvjeraZnanja: review blok kao niz recall gate-ova + sažetak promjene jačine; kartica „Znanje slabi“ na Danas; kartica „Jačina znanja“ na Predmetu
- [x] Dorada poslije e2e: „Dalje“ zaključan kad se onboarding otvori na kasnijem koraku (#146); sažetak provjere sa oznakom jačine i „provjera za N dana“ umjesto procenata (#147, #149); datum i dani do ispita na Danas po granici dana (#148); povezana ispitna pitanja nude se i tokom sesije (#150)
- [x] **DoD** (uz opći DoD): poglavlje pročitano u sesiji prolazi recall gate i dobija level 2, FSRS stanje i `next_review_on`, review blok se pojavi u planu i radi se kao Provjera znanja, push stiže na telefon → `v0.9.0` (browser e2e na previewu sa privremenim korisnikom, 390 px: onboarding sa grubom veličinom + ručni sadržaj sa ispitnim pitanjima, temom i karticom → sesija → „Spasi i testiraj se“ → gate (ispitno pitanje, bilješke, kartica) → u bazi level 2 / „Znam“, FSRS kolone, `review_logs` sa proteklim danima i stabilnošću; provjera na redu → review blok u planu i kartica „Provjera znanja“ na Danas → Provjera znanja → sažetak, sesija u modu `review`; push pretplata i probno obavještenje poslano kroz `notify` + `pg_cron`. Popravke iz testa: #146, #147, #148, #149, #150; uz to `CRON_SECRET` i vault tajna su usklađeni, pa i `sync-calendar` cron sad prolazi)

## Sprint 11 — AI sadržaj i asistent

Wrapper, `ai_runs`, rate limit, `image.ts` i pgvector su iz Sprinta 6.

- [ ] Anthropic: kartica, workspace ključ, `LLM_PROVIDER=anthropic`, prompt caching za sistemske promptove (ako je kartica dodana)
  - Odluka (početak Sprinta 11): Anthropic nalog još nema karticu, pa sve ide kroz Gemini (`LLM_PROVIDER=gemini`); stavka ostaje otvorena i ne blokira sprint
- [x] Embeddings (`gte-small`) za jedinice, bilješke, kartice, pitanja i teme; prijedlog veza pitanje ↔ poglavlje i dedupe tema bez LLM poziva
  - Migracije `0020_ai_content.sql` + `0021_embedding_tables.sql`: vektori u `unit_embeddings`, `card_embeddings`, `topic_embeddings` (triger briše zastarjeli vektor; ne u samim tabelama, da ih `select('*')` ne vuče), `question_links` (direktna veza, odluka Sprinta 11), `timetable_entries.note`, RPC `question_candidates` i `match_notes`; prijedlog obima za poglavlja je pravilo bez LLM-a (PRD „Obim ispita“). `0023_fix_stale_embedding_trigger.sql`: triger iz 0021 je rušio svaki update `units`/`cards`/`topics` (nađeno u e2e, popravljeno uz OK)
- [x] `evals/`: fiksne slike sadržaja i rasporeda nastave, provjera Zod šeme i očekivanog broja jedinica
  - Slike sadržaja knjige, liste pitanja i rasporeda nastave (render iz HTML-a) + tekst skripte; `npm run eval` traži `GEMINI_API_KEY` u terminalu (SETUP 4.6) — isti slučajevi su prošli kroz deployane funkcije u e2e
- [x] `parse-toc` → DodajIzvor → Parsiranje (pregled: novo / izmijenjeno / arhivira se); slike sadržaja se brišu nakon parsiranja; zamjena privremenog izvora (gruba veličina) pravim sadržajem
- [x] Merge po `label` + testovi (merge iz Sprinta 3 se koristi i za AI uvoz)
- [x] Ručni unos: dugme „Procijeni težinu AI-jem“ u pregledu
- [x] `parse-questions`, teme pri uvozu (postojeće teme u promptu, ručne se ne prepisuju)
  - Teme se dedupliraju bez LLM-a (isto ime, pa gte-small sličnost ≥ 0.93); poslije uvoza pitanja ekran „Veze s poglavljima“ (AI prijedlog → pregled → Spasi; „Preskoči“ ostaje kao odbijena veza)
- [x] ObimIspita: AI prijedlog, ručna izmjena zaključana (prijedlog je pravilo bez LLM-a: poglavlja po redu i minutama po parcijalama, pitanja prate povezana poglavlja; samo za jedinice bez reda)
- [x] `parse-timetable` + „Uslikaj raspored“ i vrsta „Raspored nastave“ u „Daj sovi dokument“ (tekst ili slika sa „pon: od 9 do 10:30 (farma)“, napomene uz termin; uparivanje predmeta preko `fuse.js`), `propose-answer`
  - Odluka (Sprint 11): `parse_timetable` je vrsta „Raspored nastave“ u istom pipelineu kao `parse-document` (dokument se čuva u Dokumentima kao „Ostalo“, slika/PDF/tekst, poruka uz dokument sužava grupu); pregled novo / izmijenjeno / preskačem, termini idu u trenutni period nastave (bez njega poruka „Prvo dodaj semestar“)
- [x] `recall-questions` (`count` 3 za recall gate, 5–10 za kviz): AI pitanja iz bilješki, slika stranice (slika se briše), opće znanje (oznaka „može se razlikovati od predavanja“, računa se samo uz još jedan izvor); kviz sa Jedinice i iz sesije, ocjene u `review_logs` + FSRS, „Spasi kao karticu“. Zaseban `quiz` alat ne postoji (PRD „Testiranje bez sadržaja literature“)
  - AI pitanja se traže dugmetom (gate: 3, kviz: 6 odmah), opće znanje samo ne podiže poglavlje na „Razumijem“ (FSRS i `review_logs` se ipak upisuju); „Predloži odgovor“ (`propose-answer`) u gate-u i na Jedinici pitanja, spašen prijedlog nosi `answer_origin = 'ai'` i oznaku „AI prijedlog · provjeri“
- [x] Sova dobija ostale alate: pretraga bilješki, recall, raspored nastave i sadržaj kroz isti razgovor (osnova je iz Sprinta 6); uvoz iz razgovora („ubaci mi ovo“ za već dat dokument) kao kartica za pregled. Do tad sova iz razgovora ništa ne mijenja i to kaže (odluka iz Sprinta 6)
  - Odluka (Sprint 11): `answer` vraća jednu akciju (`search_notes`, `quiz`, `add_timetable`, `add_contents`, `import_document`), app je izvrši i prikaže karticu; pretraga bilješki je vektor + leksička provjera bez LLM-a, pa tekst bilješki ne ide u prompt; „ubaci mi ovo“ ponovo čita zadnji dokument iz razgovora kao izabranu vrstu i daje prijedlog za pregled
- [x] Povezani kalendari, vrsta „Rokovi“ (Moodle): kartica „N novih rokova iz Moodlea“ → pregled novo / izmijenjeno / preskačem → `deadlines`, uparivanje predmeta (`fuse.js`)
  - Migracija `0022_event_category.sql` (`external_events.category` iz ICS `CATEGORIES`, Moodle tu piše predmet); `sync-calendar` sinhronizuje i feedove „Rokovi“ (ne blokiraju vrijeme), pomjeren datum zadržava vezu na rok i „preskačem“; kartica je jedna od kartica akcije na Danas, pregled na `/today/moodle`
- [x] Web Share Target u manifestu (Android): podijeljen PDF/slika otvara „Daj sovi dokument“ sa prilogom
- [x] Kartice: izvoz CSV (Anki), uvoz teksta „pojam ⇥ definicija“
  - Uz Anki CSV i „Kartice za Quizlet · Kopiraj“ (tab / nova linija za Quizlet → Uvezi); uvoz na Jedinici prima tab ili crticu s razmakom (Quizletov izvoz)
- [x] Dorada poslije e2e: veze s poglavljima čekaju spašena pitanja i šire teme (#168), triger embeddinga (#169), ispitno pitanje testirano samo sebe u gate-u (#170), liste u prijedlogu odgovora (#171), favicon na iOS-u (#166)
- [x] **DoD** (uz opći DoD): uvoz sadržaja slikom i pitanja tekstom kroz AI s pregledom, merge po oznaci, teme i veze pitanje ↔ poglavlje; AI pitanja i kviz idu u `review_logs` i FSRS; asistent koristi alate bez direktnog pisanja; Moodle rokovi i raspored nastave kroz pregled → `v0.10.0` (browser e2e na previewu sa privremenim korisnikom, 390 px: slika sadržaja → 18 jedinica sa težinom, izvedenim stranicama i temama, slika obrisana; zalijepljena pitanja → „Veze s poglavljima“ 6/6 tačno → ObimIspita sa AI redovima; kviz iz bilješki → level 2, FSRS i `review_logs.source = notes`, „Spasi kao karticu“; ispitno pitanje → „Predloži odgovor“ → `answer_origin = 'ai'`, „Znam“; chat „gdje sam pisala o …“ → kartica bilješki, raspored nastave iz teksta → 2 termina u periodu nastave; Moodle feed → rok upisan i uparen, preskočen događaj ignorisan, pomjeren datum → „izmijenjeno“ → ažuriran; uvoz kartica, Anki CSV i Quizlet tekst. Web Share Target je u manifestu i service workeru, a dijeljenje s Android telefona ostaje za ručnu provjeru. 18 AI poziva ukupno; korisnik, fajlovi i lokalni ključevi obrisani)

## Sprint 12 — UX dorada i sigurnost

Odluke iz pregleda nakon Sprinta 11 (oktobar 2026): PRD „Navigacija, pretraga, teme i geste“, „Pregled“ (vodeći princip: manje odluka), design README „Odluke nakon v0.10.0“. Mockupi za Pretragu i Izgled (teme) prvo.

- [x] AI dugme samo ikona: bez labela i podvlake; isključeno `bg-white/30` + ikona `brand-accent`, uključeno `glass-tint` + bijela ikona; `aria-label` „AI asistent“
- [x] Sticky gornji red (`TopBar` u `AppShell`): `sticky top-0` + safe-area, sadržaj ispod se zamuti (`backdrop-filter` blur, maska za meku donju ivicu), fallback platno 0.92
- [x] Meni: naziv sekcije je link na glavnu stranicu (Plan, Predmeti, Napredak, Postavke), chevron je zasebno dugme 44 px; animirano otvaranje podstranica
- [x] Sheetovi: `BottomSheet` na shadcn Drawer (`vaul`), povlačenje nadolje zatvara, kriva `cubic-bezier(0.32, 0.72, 0, 1)` ~400 ms, `prefers-reduced-motion` → fade
  - Povlači se samo ručka (`handleOnly`): forme, označavanje teksta i scroll unutar sheeta ostaju kao prije; tastatura ide preko `--vv-bottom` (vaul `repositionInputs` isključen)
- [x] Exam kartice na Danas po mockupu: datum → ime → % → traka; dani do ispita desno u redu datuma; % i traka uvijek (bez izvora „—“), jednaka visina; traka 3 px radijus, track 0.65
- [x] Swipe ulijevo na listama (sesije, termini nastave, blokovi, izvori, predmeti, rokovi, dokumenti): arhiviraj / obriši / preskoči, toast Poništi, iste akcije u „⋯“ / dugom pritisku
  - Odluka (Sprint 12): izvor dobija arhiviranje (`sources.archived_at`, migracija `0025_source_archive.sql`): arhiviran izvor ispada iz plana, napretka i obima, jedinice i historija ostaju; „Arhivirani izvori“ na predmetu ga vraćaju. Brisanje koje se ne može vratiti poslije (sesija, termin, rok, dokument) sakrije red odmah, a briše se tek kad toast Poništi istekne. Iste radnje: dugi pritisak, desni klik i skriveno dugme „Radnje“ (tastatura)
- [x] Pretraga: ikona u gornjem redu, indeks ekrana i postavki sa sinonimima + podaci iz keša, `fuse.js`, offline, nedavne
- [x] Teme boja: tokeni po `[data-theme]` (brand, `glass-tint`, `btn-primary`, magla, `theme-color`), bez hardkodirane rgba u utility-jima; Lavanda, Grafit, Pijesak, Kadulja, Okean; Postavke → Izgled; migracija `profiles.theme`
- [x] „Više vremena ovaj dan“ na Plan → Dan i u pretrazi (model `availability_days` postoji)
  - Jedan tap podiže maksimum tog dana (`availability_days.cap_min`: +30 min / +1 h / +2 h / +3 h) uz Poništi; ako je maksimum već koliko i slobodnog vremena, sheet upućuje na Dostupnost
- [x] Fokus kartica na Danas sa dva prstena po mockupu (`Danas.dc.html:35-46`): vanjski plan danas (`brand-accent`), unutrašnji sedmica (pink), 80 px; sada je jedan prsten u `FocusBar.tsx`
- [x] Blok na listi Danas: tap otvara “Započeti sesiju sada?” (Počni, Uredi, Preskoči, Obriši / Izbaci iz plana); “+ Dodaj blok” na listi; “Počni” na kartici Sljedeće ostaje direktan; “Odradila sam bez timera” (ručna sesija vezana za blok) i “Drugi predmet u ovo vrijeme” u “Obriši blok?”; postavka “Početak dana” se zove “Granica dana”
  - Granica dana nije red u Postavkama (predlaže je onboarding iz vremena lijeganja), pa nema šta preimenovati u appu; naslov sheeta nazad iz sesije je “Završi sesiju?” (odluka korisnice)
- [x] Nazad dok sesija radi (strelica, browser, Android gest): sheet Nastavi / Izađi, timer radi dalje / Završi ranije / Odbaci sesiju
- [x] BlockSheet: prekidač “Zadrži ovo vrijeme” (default uključen = ručni blok; isključen = AI blok koji replan smije presložiti) + “Vrati planu” na pojedinačnom ručnom bloku
- [x] Današnji dan se preslaže: današnji slobodni termini u `input_hash`, promjena dostupnosti / nastave / zauzetosti ponovo smjesti današnje nezapočete AI blokove od sada (toast + Poništi); više slobodnog vremena → kartica “Imaš X min više danas”; testovi u `state.ts` / `plan()`
  - Odluka (Sprint 12): na svaku promjenu današnjih termina (ne samo kad blok više ne stane) današnji nezapočeti AI blokovi dobiju nova vremena; potpis termina je u `plan_runs.today_slots` (migracija `0024_theme_and_today_slots.sql`, uz `profiles.theme`), pa svaki uređaj zna šta se promijenilo. Danas se pri tome ne dodaje posao (kapacitet 0); dobijeno vrijeme nudi kartica
- [x] Sigurnost u CI: CodeQL, Dependabot, `npm audit --audit-level=high`, gitleaks, `supabase db lint` / advisors; RLS testovi (drugi korisnik i `anon`); `public/_headers` sa CSP-om
  - Odluka (Sprint 12): repo postaje javan (CodeQL na privatnom ličnom repou ne radi bez plaćenog Code Security); prije toga gitleaks preko cijele historije mora biti zelen. RLS testovi su pgTAP (`supabase/tests/database/rls.test.sql`) u CI jobu `db` sa lokalnim Supabaseom (`auto_expose_new_tables = false` kao na hostovanom projektu). GitHub koraci u SETUP.md 2a
- [x] Dorada poslije pregleda na previewu: nazad iz sesije bez pitanja i „Završi“ uvijek sa sheetom, „Dodaj blok“ sa prijedlogom plana (spojeno „Imam još vremena“) i „Započeti odmah?“, djelimično pročitane jedinice (`units.read_amount`), arhiviranje ispita i popravni skriven dok ne zatreba (`0026`), Raspored sa zauzetošću iz kalendara i stvarnim vremenom odrađenih blokova, kvadratne kartice ispita, kalendar 00–24 sa pilulom mjeseca, teme i za sheetove i meni, sheetovi skrolaju na dodir (#179–#198)
- [x] **DoD** (uz opći DoD): svaka stavka provjerena na 390 px na telefonu, sigurnosni koraci zeleni u CI → `v0.10.1` (pregled na previewu potvrdila korisnica; CI: check, db, secrets, CodeQL zeleni; migracije 0024–0026 primijenjene)

## Sprint 13 — Akademska struktura, materijali i podsjetnici

PRD „Akademska godina i semestar“, „AI uvoz“ (plan i program, fakultet s interneta, raspored predavanja/vjezbi), „Povezani kalendari i integracije“ (materijali), „Scheduler“ (dan pred ispit), „Podsjetnici i notifikacije“, „Onboarding“ (1b, 6).

- [x] Mockupi: `AkademskaGodina`, `PlanIProgram`, `Materijali`, `DanPredIspit`, `Podsjetnici` (`.dc.html`, design README „Sprint 13“)
  - Odluke uz mockupe: Predmeti po semestru; Drive folder = jedan izvor, PDF = jedinica; „Kasniš 15 min“ bez prekidača

- [x] Migracija: `academic_years`, `academic_periods.academic_year_id`, `subjects.academic_year_id` + `semester_no`, `profiles.institution` / `study_program` / `year_of_study` / `reminder_offsets_min`, `assessments.eve_reserved`, `sources.file_name` / `drive_file_id` / `external_url`, nove vrste `push_jobs` i `ai_task`; regenerisan `database.ts`
  - `0027_academic_structure_reminders.sql`; uz plan još `profiles.academic_search` (zadnja pretraga fakulteta čeka pregled), `plan_blocks.skip_requested_at` (Preskoči iz notifikacije bilježi server, app primijeni `skipBlock()` pri otvaranju) i `push_jobs.block_id` / `action_token_hash` / `action_used_at`
- [x] Predmeti grupisani po godini i semestru (trenutni otvoren, ostali sklopljeni, „prenesen“ za nepoložene), default semestar za novi predmet, kartica „Nova akademska godina“
  - `src/lib/academic/` (godina od 1. oktobra, semestar iz perioda nastave godine ili mjeseca, grupe, „prenesen“, ponuda nove godine); Postavke → Fakultet i godina (`/settings/academic`): podaci, akademske godine. Prva akademska godina uzme aktivne predmete bez godine (trenutni semestar); istekla godina nije trenutna, pa se njeni semestri sklope ispod „Ranije“ dok se ne doda nova
- [x] Onboarding korak 1b „Fakultet i godina“ (preskočiv) i podsjetnici u koraku 6
- [x] `find-academic-info`: web search kroz wrapper (Gemini grounding / Anthropic web search), lista dokumenata → `parse-document` pregled sa linkom na izvor
- [x] Plan i program (`syllabus`) u `parse-document`: literatura → izvori, sedmične teme → teme i tempo predavanja, bodovanje → ispiti i bodovi; pregled po predmetu
  - `_shared/academicSearch.ts`, `find-academic-info` (`search` / `fetch`), web search u `_shared/llm.ts` (Gemini grounding, Anthropic `web_search_20250305`), `src/lib/import/syllabus.ts` (prijedlog po predmetu, uparivanje knjiga po naslovu i autoru, „Upari sa…“), ekran „Nađeno na internetu“ (`/settings/academic/found`), kartica u onboardingu, pretraga poslije spašavanja fakulteta; promptfoo eval `syllabus.txt`
- [x] PDF s uređaja: outline + broj stranica preko `pdf.js` → pregled kao `parse-toc`; AI samo za stranice sadržaja kad nema outline-a
- [x] Google Drive Picker (`drive.file`): fajl ili folder → isti tok, izvor pamti `drive_file_id` i link; SETUP.md — **privremeno isključeno** (folder ne radi sa `drive.file`, odluka o scope-u otvorena)
  - `src/lib/outline/pdf.ts` (outline → jedinice preko istog parsera kao `parse-toc`, pomak iz oznaka stranica, stranice sadržaja, fajl = jedinica), `pdfRead.ts` (pdf.js), `drive.ts` (GIS token + Picker, preuzimanje u browser). Odluka: u Pickeru se biraju PDF-ovi (više odjednom, folder se otvori i označe svi), jer `drive.file` za izabran folder ne daje pouzdano pristup fajlovima u njemu; više fajlova = jedan izvor, fajl = jedinica. Prezentacije: svaki PDF je jedna jedinica sa brojem slajdova. CSP dozvoljava samo Google prijavu, Picker i Drive API
- [x] Dan pred ispit: kartica 3 dana prije, prekidač u ExamSheetu, `plan()` pravilo (samo taj predmet, ponavljanja drugih se pomjeraju, dva ispita zaredom → bliži), `input_hash` + testovi i property test (rezervisan dan nema blok drugog predmeta)
  - `src/lib/scheduler/eve.ts` (`reservedDays`, `eveCandidate`): zadnji dan sa slobodnim vremenom prije ispita, najviše 7 dana unazad; rezervisan dan ponavlja cijeli obim (i već ponovljeno), slabije jedinice prve; kartica „Dan pred ispit“ na Danas, prekidač u ExamSheetu, traka sa „Ukloni“ u Plan → Dan
- [x] Podsjetnici prije svakog bloka (pomaci, preskok samo iza započetog bloka, tihi sati), „kasniš 15 min“, akcije Započni (deep link) i Preskoči (`push-action`, jednokratni token); zamjenjuje `first_block` 10 min
  - Onboarding ima 9 koraka (1b je drugi; podsjetnici u koraku 7 „Pauze i podsjetnici“). Migracija `0028_push_job_actions.sql` (`push_jobs.actions`: tekstovi dugmadi i „Preskočeno“ na jeziku korisnika). `notify` prije slanja provjeri blok (nije započet, preskočen ni u toku prethodni), pa napravi jednokratni token (čuva se hash); `push-action` upiše `skip_requested_at`, a `PendingSkipRunner` u appu primijeni `skipBlock()`. Započni / tap: `/?block=<id>` otvara „Započeti sesiju sada?“
- [x] Dorada poslije pregleda na previewu: jedno dugme „Dodaj sesiju“ na praznoj kartici „Sljedeće“, sheetovi više ne skrolaju u prazno (vaul `::after`), stranica jedinice bez crtica bez značenja, `PendingSkipRunner` unutar routera (#205, #209)
- [x] **DoD** (uz opći DoD): plan i program sa interneta ili PDF-a → izvori, teme i bodovi kroz pregled; PDF sa outline-om → jedinice bez AI poziva; rezervisan dan pred ispit u planu; podsjetnik i Preskoči iz notifikacije na Androidu → `v0.10.2` (release na zahtjev korisnice; CI: check, db, secrets, CodeQL zeleni; migracije 0027–0028 primijenjene; `notify`, `push-action`, `find-academic-info`, `parse-document` deployane. PDF sa outline-om provjeren pravim PDF-om u harnessu; web pretraga, plan i program kroz AI i Preskoči na Androidu se provjeravaju na produkciji; Google Drive čeka `VITE_GOOGLE_*` iz SETUP 5c)
- [x] Dorada poslije v0.10.2 → `v0.10.3` (#215–#222): onboarding 1b se više ne zamrzava; „Fakultet s interneta“ traži i plan i program iz ranijih godina; dokument sa linka (Daj dokument, Nađeno, onboarding, Dokumenti i link poslan u chatu) uz provjeru svakog preusmjerenja; dokument se čita bez napuštanja stranice; plan i program cijelog studija samo za tvoju godinu (stranice godine bez AI-ja, dijelovi od 40 000 znakova), izborni predmeti jednim tapom, poglavlja kao teme i privremeni izvor „Predavanja“, literatura se samo nudi; čitanje u pozadini sa bannerom i obavještenjem; streaming odgovora asistenta (`answer` SSE); boja statusne trake na iOS-u po temi; Google Drive privremeno isključen (`DRIVE_ENABLED`). `parse-document`, `find-academic-info` i `answer` deployane

## Sprint 14 — Povezani kalendari: klasifikacija i Google dvosmjerno

[CALENDAR-SYNC.md](CALENDAR-SYNC.md) (arhitektura i odluke), PRD „Povezani kalendari i integracije“. Zamjenjuje ICS izvoz plana (bio u Sprintu 23) i Google Calendar API iz „Kasnije“.

- [x] Plan i odluke: `docs/CALENDAR-SYNC.md`; Apple iCloud isključen, ICS izvoz zamijenjen
- [x] Sync pri otvaranju i povratku u app za svaki feed (i samo-Moodle), Realtime na `external_events` i `plan_blocks` (`0029_calendar_realtime.sql`) → refetch i replan bez reloada
- [x] Plan → Dan: pilula „Uredi dan“ i tap na prazno vrijeme (`EditDaySheet`: kad učim ovaj dan, više vremena, dodaj blok, Dostupnost, Raspored) umjesto dugmadi Raspored i Dostupnost u zaglavlju
- [x] Vrsta feeda iz linka (`src/lib/calendar/feedKind.ts`: Moodle = rokovi), promjena vrste na feedu; servisi Google, Outlook, Moodle
- [x] Klasifikacija događaja: `external_events.kind` / `kind_by` (`0031`), pravila u `src/lib/calendar/classify.ts` + testovi (računaju se u app-u, ne spremaju), `classify-events` (AI samo za nejasne, `ai_runs`), `eventBlocks` po vrsti, „Vrsta događaja“ na događaju, rokovi iz bilo kojeg kalendara u „Rokovi iz kalendara“
  - Prijedlozi ispita i serija predavanja idu uz duplikate
- [x] Google OAuth (`google-calendar`, refresh token samo za service role), izbor kalendara zauzetosti, kalendar „Hoot“, `GoogleCalendarCard`; consent screen ostaje „Testing“ (ponovno povezivanje svakih 7 dana) do Brandinga i publish-a; SETUP.md 5d
- [x] Hoot → Google: app računa `calendar_items` (`src/lib/calendar/items.ts`, `GooglePush`: blokovi i nastava 14 dana, ispiti, rokovi) → `google-calendar` push, `reconcile()` sa ponovnim korištenjem događaja bloka, `hootKey`, `etag`, `pushed_hash`, link „Započni“ (`/?block=<id>`); odluka: bez outbox triggera (replan mijenja ID-jeve blokova)
- [x] Google → Hoot: `events.watch` + `google-calendar-sync` (prozor 7/120 dana umjesto `syncToken`), zajednički upis sa ICS-om (`_shared/externalEvents.ts`); pomjeren blok = ručni, obrisan = preskočen (`skip_requested_at`); cron 15 min i obnova kanala
- [x] Dva moda bloka: Automatski / Fiksno (BlockSheet „Način bloka“ umjesto „Zadrži ovo vrijeme“ i „Vrati planu“, oznaka „fiksno“), svaki Fiksni blok se vraća na Automatski
- [x] Pomjeren ispit u tvom kalendaru → „Promijenjeno u kalendaru“ (Uzmi novi datum / Zadrži stari); ispit pomjeren u kalendaru „Hoot“ se vraća na Hoot-ovu verziju
- [x] Duplikati: `calendar_matches` (`0032`), `src/lib/calendar/match.ts` + testovi, „Iz kalendara“ (Dodaj / Spoji / Google zamjenjuje / Hoot zamjenjuje / Zadrži oba / Preskoči), uvoz predavanja i ispita povezano, bez dvostruke zauzetosti i bez kopije u kalendaru „Hoot“
- [x] „Već imaš“ u uvozu rasporeda i ispita iz slike / PDF-a: postojeće uparivanje (`existingId`) to već pokriva, u oba smjera
- [x] Status u Planu: badge u zaglavlju (Google: sinhronizovano prije X / čeka / nije povezano → Povezani kalendari), na bloku oznaka sinhronizovan / čeka (`calendar_links`), na događaju iz Google-a oznaka „iz Google kalendara“
- [x] Onboarding korak 2: „Poveži Google kalendar“ prvi (povratak na korak), nađena predavanja i ispiti → „Iz kalendara“, raspored iz Google-a umjesto ručnog unosa
- [x] „Je li predavanje?“ za neprepoznate sedmične serije („Iz kalendara“, onboarding samo kad ništa drugo nije nađeno)
- [x] Dorada poslije testa na dev-u (#226–#228): blok pomjeren u Google-u se primijeni (`0034`, prava `service_role`), tag „Sinhronizovano sa Google-om“ pored naslova Plana, kartice dana koje se šire (Uredi / Detalji / Promijeni vrstu), „Vrati predloženi plan“ sa pregledom u „Uredi dan“, jedan odbijen događaj ne zaustavlja push, rok u Google-u kao 15 min prije roka
  - iPhone Kalendar povlači Google račun periodično (Preuzimanje, najmanje 15 min), pa promjena iz Hoot-a kasni samo tamo; Google Calendar je pokazuje odmah
- [x] **DoD** (uz opći DoD): blok promijenjen u app-u je u Google kalendaru za par sekundi i obratno; link iz događaja otvara „Započeti sesiju sada?“; predavanje koje je i u Google-u i u Hoot-u postoji jednom; nijedan token ni link u logovima → `v0.10.4` (migracije 0029–0034 primijenjene; `google-calendar`, `google-calendar-sync`, `classify-events`, `sync-calendar` deployane; cron `google-calendar-sync` svakih 15 min; provjereno na dev-u sa Google kalendarom i iPhoneom)

## Sprint 15 — ML temelj

Istraživanje i obrazloženje: [RESEARCH-ML-2026-10.md](RESEARCH-ML-2026-10.md). Python (`ml/`) trenira, TS (`src/lib/`) izvršava; artefakti su JSON sa `version` u `input_hash`. Higijena podataka ide prva, jer se podaci skupljaju od danas.

- [x] Istraživanje: adaptivni scheduling, ML i diskretna optimizacija (`docs/RESEARCH-ML-2026-10.md`)
- [x] Migracija `ml_signals`: `review_logs.rating` (1–4), `state_before`, `difficulty_before`, `retrievability_before`; `plan_blocks` snimak featura pri planu (`day_load_min`, `days_to_goal`, `demand`, dio dana) i opcionalni `skip_reason`; `study_sessions.app_leaves` / `app_away_sec` (pomjereno iz Sprinta 17); upis u `review/apply.ts` i pri kreiranju blokova; `db:types`. Oznake za model: odrađen / eksplicitno preskočen / nepotvrđen (prošao bez oznake), nikad „odrađen“ iz proteklog vremena (RESEARCH-ML 1.2)
- [x] `ml/` (uv, numpy, pandas, scipy, scikit-learn, NumPyro, jupyter): izvoz podataka kao korisnik (RLS, parquet, bez slobodnog teksta), EDA notebook
- [x] Simulator `scripts/sim/` (TS): pravi `plan()` + `placeTimes()` i model studenta (log-normalno trajanje uz planning fallacy, odrađenost po terminu i opterećenju, sklonost izbjegavanju po predmetu (dopuna 29. okt: neki predmeti imaju nižu odrađenost i veće kašnjenje starta), FSRS zaboravljanje, „Danas ne mogu“), seed; baseline metrike (R na ispitu × bodovi, deficit, propušteni blokovi, promjena plana, varijansa opterećenja)
- [x] `src/lib/scheduler/feasibility.ts`: EDF / max-flow test izvodljivosti + property test „izvodljivo ⇒ `plan()` bez deficita“; LP (HiGHS wasm) samo ako test nađe propuste
- [x] Model trajanja: hijerarhijski log-normalni (`src/lib/estimates/model.ts`, `priors.json`) umjesto `k/(k+5)`, `n/(n+3)`, `j/(j+2)`; P50/P80, plan po P80 za prioritet 4–5; backtest notebook (MAE log-minuta, pokrivenost P80) + test TS = Python (odluka 29. okt: plan po očekivanom trajanju za sve prioritete, P80 samo za prognozu; simulator sa procjeniteljem `old` / `model`, kriterij R×bodovi ≤ 2%, ostale metrike ≤ 5%)
- [x] Model odrađenosti bloka: Bayesovska logistička regresija (`src/lib/slots/`, prior iz Pythona, lični Laplace update); predmet kao hijerarhijski efekat (dopuna 29. okt, PRD „Termini učenja“ → Odrađenost kao model), koji razdvaja izbjegavan predmet od lošeg termina i postaje ulaz uvida „Izbjegavanje“ u Sprintu 17; simulator mora pokazati da model nađe predmet sa sklonošću izbjegavanju; kapacitet po terminu umjesto jednog ρ; ulaz u ocjene termina i Thompson (Sprint 17) sa sigurnim istraživanjem (ε od najboljeg, ≤ 1 istraživački blok sedmično) (odluke 29. okt: ρ zadržava nivo, model daje oblik po danima; oprezne ocjene uz `SLOT_GAP` 5 p.p.; istraživački dan po sedmici; simulator sa zajedničkim slučajnim brojevima i novim baseline-om)
- [x] Lični FSRS parametri (`@open-spaced-repetition/binding`, spike COOP/COEP; rezerva `fsrs-browser` ili `ml/`) od ~100 ponavljanja → `profiles.fsrs_params` → `srs/index.ts` i `input_hash` (spike 29. okt: threadless `binding-wasm32-wasip1` 0.6.0 u Web Workeru radi bez COOP/COEP; treba CSP `'wasm-unsafe-eval'` i `worker.format: 'es'`; lični parametri samo kad im je log-loss van uzorka bolji od defaulta; iOS Safari još provjeriti na uređaju)
- [x] Ponavljanja ciljana na ispit: izbor po `ΔR(dan ispita) × bodovi` po minuti umjesto „bliži ispit, pa niži R“; simulator ne smije pokazati pad (29. okt: ΔR po FSRS-6 stabilnosti za uspjeh/neuspjeh; bodovi = `points_max` po jedinici obima, bez bodova medijan poznatih; simulator 1000 seedova R×bodovi 0,560 prema 0,559, deficit −0,8 %)
- [x] `ml/fsrs/`: reprodukcija srs-benchmarka na uzorku `anki-revlogs-10k` (portfolio) (29. okt: 100 kolekcija, „without same-day“; FSRS-6 preko fsrs-rs 0,349 log-loss / 0,070 RMSE(bins), unutar 99 % CI od benchmarka; GRU bez pretreninga 0,368 / 0,078, bolji kod 24 % korisnika; Hoot skala bez Easy +0,0016 RMSE(bins); `ml/fsrs/README.md`, `notebooks/fsrs_benchmark.ipynb`)
- [x] MLOps (PRD „Dopune“ → MLOps): `.github/workflows/train.yml` (ručno + mjesečno) izvoz → trening → backtest → simulator; PR sa novim artefaktom samo bez pogoršanja prema `baseline.json`; praćenje pokrivenosti P80, Brier odrađenosti i FSRS kalibracije po sedmici (`ml-monitor.yml`; izvoz u CI kao korisnik preko `SUPABASE_DB_URL` + `HOOT_USER_ID`, PR preko `ML_PR_TOKEN`, `docs/SETUP.md` 5e)
- [x] **DoD:** svaki model ima backtest u `ml/notebooks/`, test TS = Python i metrike simulatora u odnosu na baseline bez pogoršanja → `v0.10.5` (backtest trajanja i odrađenosti, FSRS-6 lični prema defaultu u `fsrs_benchmark.ipynb`; TS = Python za oznake, trajanje i odrađenost; `npm run sim -- --seeds 100 --check` bez pogoršanja; migracija 0035 primijenjena. Otvoreno: iOS Safari test FSRS optimizera na uređaju i Secrets za `train.yml` / `ml-monitor.yml` iz SETUP 5e)

## Sprint 16 — Doživljaj, prijava i energija

Odluke od 29. okt 2026, PRD „Dopune, 29. okt 2026“. Dva PR-a: (1) doživljaj i prijava, (2) učenje i AI.

- [x] Toastovi i potvrde: jedan sistem (uspjeh, greška, Poništi) za sve upise; dijalog samo za nepovratne radnje
- [x] Čestitke: završen blok, dan, „Ponovljeno“, sedmica u planu (poruka, animacija prstena, vibracija); bez maskote
- [x] Skeleton učitavanje po ekranima (Danas, Plan, Predmeti, Predmet, Izvor, Napredak); spinner samo u dugmadi
- [x] Landing stranica `/` za neprijavljene (mockup u `docs/design/` prije koda), bs i en
- [x] Email šablon prijave u Liquid Glass izgledu (SETUP.md 3)
- [x] Prijava: lozinka poslije prve prijave kodom; Google OAuth (provjera redirecta u iOS PWA, SETUP.md 3a); Apple uz Capacitor (nema Apple Developer Programa); passkey (Supabase beta) uz vlastitu domenu, odluka 1. nov 2026
- [x] Energija dana: brze akcije „Nemam energije“ / „Pun/a sam energije“; `day_energy` po datumu kao ulaz u `plan()` i `input_hash`; property testovi (low ne prelazi svoj udio kapaciteta, high ne prelazi limit rasta); ML signal uz blokove. Odluka 1. nov 2026: šta low/high znači uči se iz dana (`energyFactors()`, prior 0,6 / 1,25, kao ρ), vidi se u Napretku i u `ml-monitor`
- [x] Ručno „Razumijem“ uz napomenu o iskrenosti: nivo 2, bez FSRS memorije, provjera za `READ_CHECK_DAYS`; `units.level_source`
- [x] `recall-questions` prima zalijepljeni tekst (gate i kviz; izvor „stranica knjige“, kao slika)
- [x] Rotacija besplatnih AI-eva: `LLM_CHAIN` u `_shared/llm.ts`, prelaz na 429/kvotu, iscrpljeni do reseta; zadaci označeni javni / privatni (privatni nikad na free tier); eval prije uključivanja modela
- [x] Kraj semestra: kartica na Danas (rezultati, prenos, „Dodaj sljedeći semestar“); gotovo prije januara 2027
- [x] Studijski program odjednom: `parse-document` vrsta `study_program` → godine, semestri, predmeti; pregled prije snimanja (PDF, slika, tekst; „s interneta“ je u Sprintu 17)
- **DoD** → `v0.10.6`

## Sprint 17 — Napredak

- [x] Studijski program s interneta (PRD „Fakultet s interneta“ → Studijski program s interneta): `FOUND_KINDS` + `study_program`, pretraga traži i cijeli program (isti poziv i keš), Nađeno → `study_program` pregled, pa kartica „Uvezi i detalje za N. godinu“ kroz plan i program; zalijepljen link / „Pogodi sama“ sa više godina → `study_program` (pravilo uz `looksLikeSyllabus`) + testovi
- [x] Progres po izvoru, ispitu, predmetu i temi; jačina po temama (`recharts`)
- [x] Statistika: sati vs plan, ispunjenost i ρ, fokus, efikasnost po dobu dana, poređenje predložaka sesije (SQL view / RPC)
- [x] `src/lib/slots/`: signali po terminu (fokus uz razloge, brzina normalizovana težinom, odrađenost Beta, kašnjenje starta, ometanja), ocjena termina sa shrinkage-om i polu-životom 6 sedmica, Thompson uzorkovanje sa seedom + testovi; ulaz u `placeTimes()` i `input_hash`
- [x] Kartice `avoid_slot` / `add_slot` (≥ 6 mjerenja), mapa termina na Napretku („Uči se… još N sesija“)
- [x] `forecast()` Monte Carlo (uzorci iz posteriora trajanja i odrađenosti bloka iz Sprinta 15; bootstrap dnevnih minuta dok modela nema, seed) + testovi; prognoza spremnosti kao raspon + vjerovatnoća na Danas i Napredak; procjena ocjene iz prognoze × R na dan ispita (PRD „Prognoza spremnosti“, „Projekcija ocjene“)
- [x] Spremnost dan prije ispita (`readiness_before`, bodovi su iz Sprinta 5), signal precjenjivanja; `celebrating` 120 px u toastu/modalu za položen ispit
- [x] `src/lib/strategist/`: kandidati akcija iz pravila sa izračunatim efektom + testovi
- [x] `strategist` edge funkcija (sedmično / na dugme): bira najviše 3 kandidata i objašnjava (Zod: `candidate_id`), bez refleksija dok je Gemini free tier; odobravanje akcija jednim tapom → replan; akcije `set_priority`, `boost_priority`, `set_mode`, `set_campaign_start`, `avoid_slot`, `add_slot`; zaostatak po predavanjima i jačina po temama u ulazu
- [x] Sedmični check-in (nedjelja): izuzeci za sljedeću sedmicu, prognoza, do 3 akcije; radi i bez AI-ja
- [x] Uvidi na Napretku (PRD „Termini učenja“ → Uvidi): najproduktivniji termini, ometanja (`visibilitychange` + „Ometena sam“; kolone `app_leaves` / `app_away_sec` iz Sprinta 15), ritam sesije, savjeti iz tabele Tehnike; svaki uvid sa jednom akcijom
- [x] Uvidi iz nauke o učenju (PRD „Termini učenja“ → Uvidi iz nauke o učenju): izbjegavanje (efekat predmeta iz Sprinta 15, strategist kandidat `first_step`), kalibracija (samoprocjena vs `review_logs`), udio prisjećanja po `mode`, kasno pred ispit; pravila u `src/lib/insights/` + testovi, „nije korisno“ i bilježenje prihvaćenih akcija
- [x] Ekran „Sedmica u retrovizoru“ (spaja sedmični check-in, uvide i dva pitanja refleksije sa čipovima); mockup prije koda
- [x] Ritam sesije (PRD „Timer, pauza i rekalibracija“): medijan do prve pauze, stvarne pauze, rano završene sesije → kartica „prebaci na 40/10?“ + testovi
- **DoD** → `v0.17.0`

## Sprint 18 — Tekst izvora i AI tutor

PRD „Dopune, 29. okt 2026“ → Tekst izvora, AI tutor. Uslov: plaćeni model (Haiku) za privatni tekst; ElevenLabs nalog (free tier).

- [x] Tekst izvora: PDF (uređaj ili Drive) → tekst po jedinici prema rasponu stranica, `source_chunks` sa embeddings; original se ne čuva; poruka za skenirani PDF (#286; Drive ostaje isključen u cijelom appu od #215)
- [x] Sažetak jedinice / poglavlja (keš po hashu teksta); opcija „sažetak umjesto čitanja“ kod deficita za prioritet 1–2 i „Koristi sažetak“ na početku sesije; procjena 20% čitanja → dužina sažetka → naučeni tempo iz sesija (`summary_words`)
- [x] Kartice iz gradiva: AI prijedlog 5–15 kartica iz teksta, bilješki ili zalijepljenog teksta → pregled → FSRS kartice
- [x] Tutor: ulazi iz bloka, sesije i jedinice; načini Objasni (citat stranice), Ispitaj me, Usmeni, Feynman; isti izbor pitanja kao recall gate; ocjene u `review_logs` i `levelAfter()`; vrijeme kao sesija (`study_segments.kind = 'tutor'`); po Tutor* boardovima (Usmeni sa glasom u stavci Glas)
- [x] Glas: edge funkcija `voice` (ElevenLabs TTS bs/en, Scribe STT), budžet free tiera iz `ai_runs`, rezerva Web Speech API
- [x] Asistent na Danas ostaje za plan i dokumente; pitanja o gradivu vode u tutora
- **DoD** → `v0.18.0`

## Sprint 19 — Uvoz gotovog plana i termina

PRD „AI uvoz, dokumenti i asistent“ → Gotov plan učenja (dopuna 2. nov 2026). Hoot uzima šta treba naučiti; kada računa `plan()`, osim termina koje korisnik fiksira.

- [x] Mockup `docs/design/UvozPlana.html` prije koda (odobren 29. nov 2026): pregled sadržaja (novo / izmijenjeno / preskačem, citati), „Tvoji termini“ sa preporučenim izborom, prekidačem Moji / Hoot raspored i pinom po terminu
- [x] Migracija `0047_study_plan_import`: meki rok modula i veza uvoza (izvor, jedinice, blokovi), redoslijed modula; `external_events.kind` vrijednost `study`; regenerisan `database.ts`
- [x] `study_plan` Zod šema u `_shared/schemas.ts` (sadržaj, sidra, tempo, termini; citat uz svaki broj i termin; bez rekurzije) + vrsta u `parse-document` + eval (15 stranica: broj modula, zadataka, termina i zbir budžeta kao u originalu)
- [x] Bez AI-ja (`src/lib/import/`): zalijepljena tabela / CSV i `.ics` fajl → isti prijedlog + testovi
- [x] Klasifikacija `study` u `src/lib/calendar/classify.ts` i `classify-events`: takvi događaji nisu zauzetost nego termini za uvoz; kartica „Našla sam N termina učenja u kalendaru“
- [x] `src/lib/import/slots.ts`: pravilo preporuke („Zadrži moje termine“ kad su u dostupnosti, bez preklapanja i `feasibility` prolazi; inače „Neka Hoot rasporedi“ uz razlog) + testovi; suha proba `plan()` + `placeTimes()` za prikaz Hoot rasporeda
- [x] `plan()`: tvrd redoslijed modula uvezenog izvora i meki rokovi modula (i iz nepinovanih termina) u ulazu i `input_hash` + property testovi; pinovani termini su ručni blokovi
- [x] Ekrani: pregled sadržaja i „Tvoji termini“, onboarding korak 7 „Imam svoj plan“ (pa korak 8), Plan → „Uvezi plan“, asistent; UrediBlok „Fiksiraj“ / skini pin (postojeći izbor Fiksno / Automatski: fiksiran blok je ručni blok)
- [x] Kartica „ispred / iza plana“ na Danas; ponovni uvoz spaja po oznaci (ručno mijenjani blokovi ostaju)

**Redizajn (PRD „Dopune, 5. nov 2026: redizajn“; mockupi u Hoot redesign canvasu):**

- [x] Vizuelni sistem Noćna sova: Figtree + Bricolage, tokeni i ravne površine umjesto stakla u `src/index.css`, teme Noć (zadana) / Grafit / Mahovina / Šljiva / Kesten, boje predmeta sa DSBoje; zaglavlje s talasom
- [x] Cilj predmeta: prekidač Uslovni + željena ocjena umjesto „Koliko ti je bitan“; `priorityFromGoal()` u `src/lib/` (uslovni → 5, ocjena 6 → 2, 7–8 → 3, 9–10 → 4, bez ocjene 3) + testovi; stari ručni prioritet se ne prepisuje; NoviPredmet i Predmet → Cilj
- [x] NoviPredmet: sekcija „Prvi izvor“ (PDF / nađi sadržaj / slika) umjesto Malo / Srednje / Puno; „Izvor dodajem kasnije“ = grubi izvor ~25 h
- [x] Sadržaj izvora s interneta: web search kroz wrapper (naslov, autor, izdanje), poglavlja kao jedinice + link i upozorenje za izdanje, pregled prije snimanja, keš po naslovu, `ai_runs`; prazan rezultat → ručni unos ili slika sadržaja; eval
- [x] Literatura iz plana i programa: „Koje od ovoga koristiš?“ u Dodaj izvor i pregledu uvoza (ništa unaprijed označeno)
- [x] Onboarding: „Plan i program“ u koraku 2; korak 7 (prvi predmet) preskočen kad uvoz da bar jedan predmet
- [x] Popravni na Predmetu kao red ispita sa „Samo ako zatreba“ (i dalje van plana dok se ne aktivira)
- [x] Danas: ikona „Prilagodi dan“ (energija, Imam samo, slobodna sesija, Imam više vremena, Danas ne mogu); link „Ili započni slobodnu sesiju sada“ ispod kartice Sljedeće
- [x] Slobodna sesija: trajanje → Hoot predloži (`pickForTime()`, Druga ideja) / Biram sam → pauze u jednom redu; sheet planiranog bloka pokazuje zadani ritam uz Promijeni (bez čipova) i „Uči sa tutorom“ kao ista sesija
- [x] Prijedlozi: „Potvrdi N“ potvrđuje i ono što je Hoot već uradio (ekran `/progress/suggestions`; „već uradio“ = propušteni blok koji je replan premjestio, Poništi ga izbacuje iz plana za ispit; Vrati odluku vraća ulaze iz zapamćenog stanja)
- [x] Bodovi: olovka po predmetu → stavke, rezultati i posebna skala ocjena; jasniji „Upiši rezultat“ (ekrani `/progress/points` i `/progress/points/:id`, red „Bodovi“ na Napretku)
- [x] Sesije: graf planirano / odrađeno vidljiv na istoj skali (sedmica po sedmica sa ‹ ›, sljedeća sedmica prikazuje plan; red Sesije na Napretku „X od Y“)
- [x] Navigacija: traka s oznakama, pozadina aktivnog taba klizi (reduced motion bez animacije); ikonska dugmad (olovka, X, pretraga, postavke) bez pozadine i teksta, ≥ 44 px
- [x] Brisanje svuda: odmah + toast „Poništi“; sheet „Potvrda brisanja“ samo za nepovratne radnje (nalog, svi podaci)
- [x] Tekst sa boardova po [design/copy-redesign-nov5.md](design/copy-redesign-nov5.md) (bs + en); uz to stalni banner kad sinhronizacija ne uspije („Pokušaj ponovo“), toast poslije Replana i toast „Predložak je obrisan“ umjesto trenutnog brisanja bez traga
- **DoD** → `v0.19.0`

## Sprint 20 — Ispiti iza tebe i pridruživanje usred semestra

PRD „Dopune, 2. nov 2026: novi korisnik i ispiti iza tebe“ → Obim poslije ispita, „Kako je prošla?“, Popravni ili integralni, „Dokle si stigla?“.

- [x] Popravka obima (ne čeka sprint, ide odmah kao `fix/` PR): grubi izvor se dijeli po svim parcijalama predmeta koje nisu „samo ako zatreba“, i prošlim i položenim (`roughScopeRows` u `src/features/plan/state.ts`), pa gradivo I parcijale poslije njenog datuma ne prelazi na II; popravni nasljeđuje obim ispita koji ponavlja (`retake_of`), nije kolona u Obimu ispita i AI prijedlog ga ne broji kao parcijalu (`partialExams()`); testovi: poslije I parcijale njeno gradivo nema ni učenje ni ponavljanja, osim uz aktivan popravni, integralni ili završni sa cijelim gradivom; predmet samo sa integralnim drži sve do njega
- [x] Mockup `docs/design/IspitIzaTebe.html` prije koda (odobren 14. dec 2026): kartica „Kako je prošla I parcijala?“, kartica „Popravni ili integralni?“, korak „Dokle si stigla?“ (onboarding, NoviPredmet, novi izvor) i isti izbor za prošli ispit u NoviPredmet
- [x] Migracija `0048_exam_outcome`: `assessments.outcome` (`passed` / `failed`, null = bez odgovora), `assessments.outcome_snoozed_until`, `assessments.activated` (null = po pravilu, `true` izabran, `false` odbijen); regenerisan `database.ts`
- [x] `src/lib/grades/`: aktivan ispit iz `passed`, `outcome` i `activated` (pao bez bodova aktivira sljedeći pokušaj; dok nema izbora, plan uzme bliži od popravnog i integralnog; odbijen se vraća kao kandidat kad padne izabrani) + testovi; `activated` i `outcome` u `input_hash`
- [x] Danas: kartica „Kako je prošla?“ dan poslije ispita bez rezultata (Položila / Nisam / Još ne znam → ponovo za 3 dana / Unesi bodove) i kartica „Popravni ili integralni?“, obje jednim tapom
- [x] `src/lib/srs/`: prve provjere za gradivo označeno odjednom raspoređene od prekosutra do zadnjeg dana prije ispita (najviše 21 dan, ranija poglavlja prva, deterministično) + testovi; „Pročitala sam“ odjednom ne pravi provjeru pročitanog
- [x] „Dokle si stigla?“ kad je usred semestra (nastava traje 2+ sedmice ili predmet ima ispit iza sebe): poslije dodavanja izvora jedan tap „do pogl. X“ po izvoru (grubi izvor: Ništa / Četvrtinu / Pola / Većinu), pa jedno pitanje Pročitala sam / Znam ga; samo jedinice u obimu aktivnih ispita; `level_source = 'manual'`; preskočivo
- **DoD** (uz opći DoD): korisnik koji počne u 7. sedmici nastave sa održanom I parcijalom dobije plan samo za II parcijalu (ili za popravni / integralni ako je I pao), sa najviše 3 tapa po predmetu; nijedan dan prve 2 sedmice nema više provjera nego što dozvoljava `review_cap_pct` → `v0.20.0`

## Sprint 21 — Prvo plan, pa prijava

PRD „Dopune, 2. nov 2026: novi korisnik i ispiti iza tebe“ → Prvo plan, pa prijava; [SETUP.md](SETUP.md#6-otvaranje-aplikacije-za-više-korisnika). Otvara app za više korisnika, pa ide prije Sprinta 22.

- [ ] Mockup `docs/design/SpasiPlan.dc.html` prije koda: landing „Počni“ bez prijave, kartica „Spasi svoj plan“, sheet (Google / email i lozinka / „Već imam nalog“), stanje „Ovo traži nalog“
- [ ] Jezik bez koraka: zadan iz jezika telefona (bs/hr/sr → bs, ostalo → en), prekidač BS | EN na landingu; locale ide u `user_metadata` pri prijavi, a šablon maila grana po `{{ .Data.locale }}` (samo jedan jezik u mailu)
- [ ] Anonimna prijava: landing „Počni“ → `signInAnonymously()` uz Turnstile (CAPTCHA važi za sve prijave), pa onboarding i prvi plan bez emaila; „Već imam nalog“ vodi na postojeću prijavu
- [ ] „Spasi svoj plan“: Google (`linkIdentity`, uključeno ručno povezivanje), email + lozinka (`updateUser`, potvrda emailom); isti `user_id`, ništa se ne kopira; email koji već ima nalog → „Prijavi se“ uz upozorenje da se ovaj plan ne spaja
- [ ] Kad se traži: kartica poslije „Tvoja sedmica“ (Kasnije → vraća se 3. i 7. dan), a obavezno prije instalacije PWA (početni ekran na iOS-u ima drugu memoriju, pa bi se plan izgubio), notifikacija, Google kalendara i Drive-a, i AI-ja preko limita
- [ ] Edge funkcije: `is_anonymous` iz JWT-a u `_shared/`; anonimno samo uvoz (raspored, akademski kalendar, plan i program, studijski program, fakultet s interneta, sadržaj izvora), najviše 5 AI poziva ukupno (`ai_runs`); ostalo vraća `needs_account` → sheet; recall gate bez AI pitanja radi kao samoprocjena + testovi
- [ ] Čišćenje: `pg_cron` sedmično briše anonimne naloge bez aktivnosti 30 dana (tabele kaskadno) i njihove fajlove u `uploads`; RLS test da anonimni korisnik vidi samo svoje
- [ ] Otvaranje (SETUP 6): domena, Resend domena, registracija i anonimna prijava uključene, rate limits; politika privatnosti i uslovi korištenja (PRD „Pravno“)
- [ ] Pristanak za zajednički ML trening (PRD „Zajednički trening“): `profiles.ml_consent_at` (opt-in, isključen po defaultu), napomena o privatnosti, povlačenje u Postavkama; regenerisan `database.ts`
- **DoD** (uz opći DoD): od landinga do prvog bloka na Danas bez emaila; spašen nalog zadrži sve (isti `user_id`) i na drugom uređaju; anonimni nalog ne potroši više od svog AI limita → `v0.21.0`

## Sprint 22 — Personalizacija i ML za više korisnika

PRD „Dopune, 2. nov 2026“, [RESEARCH-ML-2026-11.md](RESEARCH-ML-2026-11.md).

- [ ] Sažetak u modelu trajanja: obilježje `summary` (sesija iz sažetka, `session_units.summary_words`) u modelu trajanja i `ml/` zajedno (paritet), kad bude dovoljno sesija sa sažetkom; do tad Bayesov tempo iz `src/lib/estimates/summary.ts`
- [ ] Ručni blokovi u modelu odrađenosti: težina `w_manual` i obilježje `manual` u `src/lib/slots/examples.ts` i `ml/hoot_ml/data.py` zajedno (paritet `completion.cases.json`), `manual = 0` pri ocjeni termina; `w_manual` u `priors.json` (verzija u `input_hash`), fit u `ml/`
- [ ] Simulator za populaciju: tipovi studenata iz raspodjele po seedu, student sa ručnim blokovima, metrike po tipu (prosjek i najgori decil), hladni start (2 sedmice), test pogrešnog priora (oporavak ≤ 3 sedmice); `baseline.json` i `--check` po tipu; `train.yml` gate na populaciji
- [ ] Migracija: `profiles.study_barriers`; onboarding korak 3 „Šta te najviše koči?“ (do 3 čipa) i „Različito / ne znam“ uz „Kad ti je najlakše učiti?“; Postavke → Ritam; regenerisan `database.ts`
- [ ] Priori iz odgovora (`src/lib/` + testovi): predložak prvog bloka, podsjetnik „kad i gdje“, `first_step`, optimizam, nesigurnost efekta predmeta, `eve_reserved` default, ciljni R, prior ρ; u `input_hash`; simulator pokazuje dobitak u hladnom startu
- [ ] Napredak: red „Rekla si …, a podaci kažu …“ sa jednim tapom
- [ ] `ml-monitor.yml`: issue `ml-alert` kad je P80 pokrivenost van 0,7–0,9 ili Brier gori od konstante 2 sedmice zaredom
- **DoD** → `v0.22.0`

## Sprint 23 — Notifikacije i dorada

- [ ] Ostale notifikacije (Web Push temelj je iz Sprinta 10, podsjetnici prije bloka i kašnjenje iz Sprinta 13): propušten blok, ponavljanje, „Dokle ste stigli?“ nakon termina, kampanja počinje za 3 dana
- [ ] Izvoz podataka (JSON) u Postavkama
- [ ] Postavke kompletne (plan, timer i predlošci, povezani kalendari, jezik, potrošnja AI iz `ai_runs`)
- [ ] Pristupačnost: touch ≥ 44 px, kontrast, aria, fokus
- [ ] Playwright E2E: onboarding, novi predmet, dodaj izvor, sesija, replan
- [ ] Eval suite (PRD „AI integracija“ → Eval suite): sve AI funkcije, Zod stopa, rubrike, budžet cijene/latencije, red-team prompt injection; CI na PR-ovima koji diraju `supabase/functions/**` ili `evals/**`, puni skup noćno
- [ ] Pretraga na bosanskom (PRD „AI integracija“ → Pretraga na bosanskom): eval recall@5 na ~50 pitanja, hibridna pretraga (full-text `simple` + `unaccent` + `pg_trgm`, RRF u RPC-u), pa `multilingual-e5-small` (384) sa verzijom modela uz vektore ako eval pokaže dobitak
- [ ] `.github/workflows/backup.yml` (sedmični `db dump`, DB lozinka u Secrets)
- [ ] Lighthouse PWA i performanse
- [ ] Prečice u manifestu (`shortcuts` u `vite.config.ts`, uz `share_target`): „Počni sljedeći blok“, „Danas“, „Imam samo 30 min“; dug pritisak na ikonu na Androidu (iOS ih ne podržava). Zamjena za widget dok je app PWA ([RESEARCH-ML-2026-10.md](RESEARCH-ML-2026-10.md) 1.2)
- **DoD** → `v1.0.0`

## Kasnije

- **v2 (odluka, oktobar 2026):** prstenovi i izazovi kao Apple Fitness, bez streaka koji puca (PRD „Tehnike učenja“); social (poslije otvaranja za više korisnika, traži dijeljenje mimo owner-only RLS-a): dijeljenje sesija i kartica, prijatelj za odgovornost (dopuna 29. okt 2026).
- Study with me uz timer: lofi muzika ili stream (YouTube embed), samo dok je app otvoren na iOS-u (PRD „Dopune“).
- OCR skeniranih PDF-ova za tekst izvora; ElevenLabs plaćeni plan uz Pretplatu.
- Tamni režim (teme su svijetle): vrijednosti na boardovima DSBoje „Noć · tamna“ i DSDanasNoc, izbor Svijetla / Tamna / Kao telefon u Izgledu (odluka 11. nov 2026).
- Read-only demo nalog sa seed podacima za portfolio.
- MCP server (opcionalno): Hoot podaci i alati uvoza za vanjske AI klijente (npr. Claude Desktop). App ga ne treba; asistent koristi tool calling u edge funkciji.
- Prijedlog obima parcijale iz onoga što je pređeno na predavanjima do datuma parcijale.
- Outlook dvosmjerno (Microsoft Graph, subscriptions) i replan na serveru ([CALENDAR-SYNC.md](CALENDAR-SYNC.md) „Kasnije“).
- Passkey prijava (Face ID / Touch ID): Supabase passkeys su beta, a Relying Party ID je domena; ide uz vlastitu domenu (odluka 1. nov 2026). Apple prijava uz Capacitor.
- Notion javna integracija (baza rokova → `deadlines`) samo ako paste kroz sovu ne bude dovoljan.
- Lični faktor brzine po jeziku izvora (`sources.language`).
- Opcionalno mjesto bloka („biblioteka“, „kuća“) uz predloženo vrijeme (namjera „kad i gdje“).
- Strategist kroz Message Batches API (−50%) kad bude više korisnika.
- Admin pregled (read-only): oznaka `role: admin` u `app_metadata`, funkcija `is_admin()` i dodatna `select` RLS politika po tabeli, ekran `/admin`.
- Zajednički trening (poslije Sprinta 21, PRD „Dopune, 2. nov 2026“ → Zajednički trening): serverska agregacija dovoljnih statistika za `train.yml` samo uz pristanak (RLS ostaje owner-only), zajednički prior tek uz ~10 korisnika sa dovoljno podataka, odgovori „Šta te koči“ kao obilježja priora.
- Native aplikacije (odluka, 29. okt 2026): Capacitor za iOS i Android, PWA ostaje; bez prepisivanja u React Native. Redom: ljuska (service worker isključen u native buildu), Google i Supabase prijava kroz sistemski preglednik + deep link (Google ne dozvoljava OAuth u WebView-u; Drive Picker možda native birač fajlova), native push (APNs/FCM uz Web Push za PWA), timer kao Live Activity / ongoing notifikacija (vrijeme iz segmenata), widget „Sljedeći blok“ (WidgetKit, Glance; podaci kroz App Group pri replanu), Share Extension i App Intents, objava (TestFlight, Play interni test). Poslije v1 i otvaranja za više korisnika; do tad prečice u manifestu i notifikacije sa akcijama.
- Pretplata (PRD „Deploy i troškovi“ → Pretplata): Besplatno / Plus / Pro, mjesečno ili po semestru; merchant of record (Paddle ili Lemon Squeezy, provjeriti BiH), tabela `subscriptions` + webhook, nivo i mjesečni budžet troška po korisniku u `_shared/llm.ts` iz `ai_runs`, Supabase Pro kad pređe limite, politika privatnosti i uslovi. Uz otvaranje za više korisnika.
- Partner za gradivo (PRD „Materijali“ faza 3, nivo Pro): indeksiranje teksta knjige bez LLM-a, pitanja vezana za raspon stranica jedinice, OCR skeniranih knjiga, provjera odgovora prema knjizi; uslovi: plaćeni Anthropic API, pretraga na bosanskom iz Sprinta 23, budžet po korisniku.
- Ispiti van fakulteta (PRD „AI uvoz“ → Ispiti van fakulteta): `subjects.context`, onboarding „Šta spremaš?“, sakrivanje fakultetskih dijelova, banka pitanja kao izvor, probni testovi u prognozi; poslije Sprinta 19 (uvoz gotovog plana).

## Stare oznake etapa

Do 2. nov 2026 ROADMAP je bio podijeljen u etape. Migracije, git historija, PR-ovi i tagovi do `v0.10.6` koriste stare oznake; ovo je prevod.

| Sprint | Stara oznaka | Tag |
| --- | --- | --- |
| 0 — Repo i alati | Etapa 0 | — |
| 1 — Temelj | Etapa 1 | `v0.1.0` |
| 2 — Predmeti, ispiti, rokovi, kalendar | Etapa 2 | `v0.2.0` |
| 3 — Izvori i jedinice ručno | Etapa 3 | `v0.3.0` |
| 4 — Akademski kalendar, raspored nastave i dostupnost | Etapa 4 | `v0.4.0` |
| 5 — Bodovi i ocjene | Etapa 5 | `v0.5.0` |
| 6 — AI temelj, uvoz i dokumenti | Etapa 6 | `v0.6.0`, `v0.6.1` |
| 7 — Timer i sesije | Etapa 7 | `v0.7.0`, `v0.7.1` |
| 8 — Redizajn Liquid Glass | Redizajn (između Etape 7 i 8) | `v0.7.2` |
| 9 — Onboarding i scheduler (9a, 9b) | Etapa 8 (8a, 8b) | `v0.8.0` |
| 10 — Recall gate, FSRS i osnovni push | Etapa 9 | `v0.9.0` |
| 11 — AI sadržaj i asistent | Etapa 10 | `v0.10.0` |
| 12 — UX dorada i sigurnost | Etapa 10b | `v0.10.1` |
| 13 — Akademska struktura, materijali i podsjetnici | Etapa 10c | `v0.10.2`, `v0.10.3` |
| 14 — Povezani kalendari: klasifikacija i Google dvosmjerno | Etapa 10d | `v0.10.4` |
| 15 — ML temelj | Etapa 11a | `v0.10.5` |
| 16 — Doživljaj, prijava i energija | Etapa 11b | `v0.10.6` |
| 17 — Napredak | Etapa 11 | `v0.17.0` |
| 18 — Tekst izvora i AI tutor | Etapa 11c | `v0.18.0` |
| 19 — Uvoz gotovog plana i termina | Etapa 11d | `v0.19.0` |
| 20 — Ispiti iza tebe i pridruživanje usred semestra | novo (2. nov 2026) | `v0.20.0` |
| 21 — Prvo plan, pa prijava | novo, iz „Kasnije“ | `v0.21.0` |
| 22 — Personalizacija i ML za više korisnika | Etapa 11e | `v0.22.0` |
| 23 — Notifikacije i dorada | Etapa 12 | `v1.0.0` |

---

## Odluke iz Sprinta 1 (odstupanja od PRD-a)

- `0001_init.sql` dodaje: triger `set_updated_at` za sve tabele sa `updated_at`, triger koji pravi `profiles` red za novog korisnika, `created_at` na `deadlines`, `updated_at` na `source_mode_rates`, `timetable_entries`, `availability_*`, `plan_blocks`, `cards`, `profiles.display_name`, indekse po `user_id`/FK.
- Data API ne izlaže nove tabele automatski: migracija daje `grant` samo roli `authenticated`; `anon` nema pristup tabelama. `ai_runs` korisnik samo čita, a piše ga Edge Function preko service role. **Svaka nova migracija mora sadržavati i `grant` za nove tabele.**
- Bucket se zove `uploads` svuda (pravi ga migracija, sa politikom vlastitog foldera).
- Zod šeme dijeljene sa Edge Functions žive u `supabase/functions/_shared/` (alias `@shared/`).
- `LlmRequest.task` koristi enum `ai_task` iz baze.
- Supabase API ključ je novi „publishable" (`sb_publishable_…`), env `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Linter je oxlint (Vite 8 default) umjesto ESLinta.
- Font Outfit se servirao lokalno (`@fontsource-variable/outfit`); od redizajna (Liquid Glass) je to Geist (`@fontsource-variable/geist`) iza sistemskog SF Pro.