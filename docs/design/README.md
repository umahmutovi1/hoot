# Dizajn · Noćna sova (od Sprinta 19)

Mockupi od Sprinta 19 su u Hoot redesign canvasu (claude.ai Design artifact `Met9BSajCuFGTUtLpiLb5U`); svaki `project/<Ime>.dc.html` je jedan
ekran od 390 px sa stanjima (`stanje`). Prenesi raspored, boje i tekst u React + Tailwind, ne kopiraj HTML ni DCLogic skripte. Tekst sa
boardova: [copy-redesign-nov5.md](copy-redesign-nov5.md). Odluke: PRD „Dopune, 5. nov 2026: redizajn“.

## Vizuelni sistem (boardovi DSPregled, DSBoje, DSTipografija, DSOblik)
- **Fontovi:** Figtree za tekst, Bricolage Grotesque 700 (-0.02em) za naslove i velike brojeve; oba lokalno (`@fontsource-variable`), brojevi `tabular-nums`.
- **Podloga:** krem #FBF5E6 (ekran), pijesak #F3EBD6 (kartica, lista), mlijeko #FFFDF7 (polje, sheet, red na kartici). Nikad čisto bijela.
- **Tekst:** tinta #17181F, #4A4A57 (sekundarni), #5B5A66 (meta), #64636D (najtiši; ≥ 4.5:1 i na pijesku).
- **Brend (tema Noć):** navy #34527A (akcija, zaglavlje), duboki #22395A (tekst na nebu), nebo #C4DCF2 (sljedeći korak, izabrano).
- **Ćilibar** #E3A23F je AI i energija, uvijek s tamnim tekstom; tamni ćilibar #8A5A12 za tekst.
- **Stanja:** urađeno #D2EBDB / #1F4A31, pažnja #F6E3B0 / #4A3406, propušteno #A63D35 (pozadina #F7D9D4).
- **Predmeti** (jaka · blaga · tamna): Roza #D97AA0 · #F5D3E0 · #5A2A40, Lavanda #8C84E0 · #D8D3F5 · #2A2560, Plava #6FA3D6 · #CFE2F5 · #1F3D63,
  Zelena #6FAE8A · #D2EBDB · #1F4A31, Narandžasta (Terakota) #D9774B · #F6D5C4 · #5A2610, Siva #7B8494 · #DEE0E4 · #2F3238. Uz to `deep` za tekst na kremu.
- **Teme** (`profiles.theme`, board Izgled): Noć `ocean` (zadana) #34527A, Grafit `graphite` #3F414C, Mahovina `sage` #3D5F4C, Šljiva `lavender` #5B3F6C,
  Kesten `sand` #6B4A33. Tamna, akcent (+10 % prema bijeloj) i nebo su izvedeni iz glavne boje. Boje predmeta su iste u svim temama.
- **Oblik:** tag 8, čip 14, dugme 16–18, red i polje 18, kartica 24–28, bento i sheet 32 (gore). Primarno dugme 56 px, radijus 18. Unutrašnji radijus = vanjski − razmak.
- **Dubina** dolazi od površine, ne sjene: kartice su ravne, samo sheet, navigacija i toast imaju meku sjenu. Bez stakla, blura i gradijenata.
- **Potpis ivice:** plavo zaglavlje s talasom na dnu, samo na vrhu ekrana.
- **Motion:** „smiri se“ `cubic-bezier(.22,1,.36,1)`, 160 dodir / 240 promjena / 400 ulaz; uz smanjen pokret sve je fade od 150 ms. Nikad beskonačno vrtenje ni treperenje.
- **Ikonska dugmad** (X, olovka, pretraga, postavke, Prilagodi dan, kebab): samo ikona, bez pozadine i teksta, 44 px, `aria-label`.
- **Sova** (board DSSova, stil A: samo oči i kljun na podlozi, kao na landingu i ikoni aplikacije): landing, energija na prvom ulazu, prazan i slobodan dan, kraj sesije, onboarding, plan ažuriran poslije propuštenog dana. Ne u listama, Planu, postavkama, greškama ni odgovorima chata; najviše jedna na ekranu, nikad u petlji. Izraz se mijenja oblikom oka, odsjajem i kljunom. Asistent se u tekstu zove „AI“ / „asistent“, nikad „sova“.
- **Tamna tema** (board DSDanasNoc, DSBoje „Noć · tamna“) je za kasniji sprint.

## U kodu
Tokeni i utility klase su u `src/index.css`: `surface` (kartica), `surface-raised` (polje, navigacija), `sheet`, `header-bar` (ljepljivo
zaglavlje), `hero` (jedna velika stvar u boji brenda), `btn-primary`, `toast`, `icon-tile`. `[data-theme]` mijenja samo `--hoot-*` tokene.

## Ljuska (NavVarijante B, Meni, DanasA, Izgled)
- **Plavo zaglavlje** (`ScreenHeader`) na svakom ekranu u app shellu. Glavni ekrani: znak i „hoot“ (Danas), pretraga i Postavke kao ikone;
  ekrani ispod njih: „‹ roditelj“ (iz mrvica) umjesto toga. Naslov ekrana (`PageTitle` 44 px, `ScreenTitle` 36 px ili `InHeader`)
  se kroz portal crta u zaglavlju, a ispod je talas. Mrvice se više ne prikazuju kao red; služe samo za „‹ roditelj“.
- **Donja traka** (`BottomNav`): Danas, Plan, AI, Predmeti, Napredak; ikona i naziv, jedna pilula (nebo, na AI ćilibar) klizi
  0.32 s, bez animacije uz smanjen pokret. Tap na aktivni tab sa podstranicama otvara tamni meni iznad trake (Plan: Kalendar,
  Dostupnost, Raspored nastave, Povezani kalendari; Predmeti: aktivni predmeti, Svi predmeti; Napredak: Pregled, Sedmica u
  retrovizoru, Sesije). Uz tastaturu traka nestaje. Stvari fiksirane pri dnu (toast, polje chata) koriste `--nav-offset`.
- Meni ☰ i gornji red sa AI pilulom (Sprint 12) su ukinuti; „Odjavi se“ je u Postavkama.

---

# Zamijenjeno: Liquid Glass (Lavanda magla, do Sprinta 18)

*Vizuelni sistem ispod je zamijenjen Noćnom sovom (Sprint 19). Tokovi ekrana i odluke ispod i dalje važe ako ih PRD dopune ne mijenjaju.*

Svaki `.dc.html` je jedan ekran (390 px, mobilni). Ovo su mockupi: prenesi raspored, boje, tekstove i tokove u React + Tailwind,
ne kopiraj HTML. `<script>` na dnu fajla je samo demo interakcija. Varijante istog ekrana (UrediBlok*, Provjera*, NoviPredmet*)
su jedna komponenta sa stanjem.

## Vizuelni sistem
- Font: SF Pro (sistemski na Apple uređajima), Geist kao zamjena: `-apple-system, BlinkMacSystemFont, "SF Pro Text", Geist, system-ui, sans-serif`
- Tekst: #14121C (primarni), #3F3B4E (sekundarni), #55516A, #6E6A80 (najtiši)
- Akcent: #6A64B8, tamni #4C4892, najtamniji #36336E
- Predmeti: roza #B66A8C, indigo #6A64B8, čelično plava #5F86B5
- Status: zelena #5E9C72, narandžasta (upozorenje) #8F6136 tekst / rgba(195,141,82,0.18) pozadina
- Pozadina ekrana: slojevi radial-gradient (lavanda, puder roza, magličasto plava) preko #ECE9F4 → #E8E5F1

## Staklo (tokeni)
- `glass`: rgba(255,255,255,0.36) + backdrop-filter: blur(28px) saturate(170%)
  + box-shadow: inset 0 0 0 0.5px rgba(255,255,255,.55), inset 0 1px 1px rgba(255,255,255,.85), inset 0 -1px 1px rgba(58,51,96,.05), 0 8px 28px rgba(58,51,96,.07)
  — BEZ border-a; rub je samo inset svjetlo.
- `glass-strong` (navigacija, input): rgba(255,255,255,0.52), blur(32px) saturate(190%), sjena 0 12px 36px rgba(58,51,96,.12)
- `glass-sheet` (bottom sheetovi): rgba(250,249,253,0.80), blur(36px)
- `glass-tint` (kartica "Sljedeće"): linear-gradient(160deg, rgba(110,103,190,.90), rgba(76,72,146,.94)) + blur
- `btn-primary`: linear-gradient(160deg, #6E67BE, #4C4892), bijeli tekst
- Zaobljenja: kartice 24–28, liste 26, dugmad/čipovi pune pilule
- Performanse: u kodu napravi `glass` kao jednu klasu/Tailwind komponentu; ako uređaj ne podržava backdrop-filter
  ili je uključeno "smanji prozirnost", padaj na rgba(255,255,255,0.85) bez blura.

## Navigacija
**Odluka nakon v0.7.2 (mockup `NavMeni.html`):** donje kapsule više nema (u Safariju je bila nepouzdana i sporija). Prvi red svakog taba:
avatar (Postavke) → AI iskra odmah desno (otvara Chat) → ☰ u desnom uglu; AI i ☰ su samo ikone, a red nema pozadinu. **Odluka nakon Sprinta 9b:** umjesto avatara je logo sove (`owl-pwa-icons/logo.svg`, prozirna pozadina, boja teksta) koji vodi na Danas; Postavke su u meniju. „✦ AI“ ima vrlo prozirnu staklenu pilulu da se vidi da je dugme; zatvaranje chata preko AI zatvara i meni. Sekcije menija se otvaraju nezavisno (otvaranje jedne ne zatvara drugu). Ispod su zaglavlje taba
i sadržaj do dna ekrana. ☰ otvara panel u staklu sheetova preko ekrana (isti prvi red, ☰ postaje ×): Danas, Plan, Predmeti, Napredak, Postavke;
stavke sa podstranicama su harmonika (otvorena je sekcija trenutne stranice), a na dnu je samo „Odjavi se“. Podstranice: Plan → Kalendar,
Dostupnost, Raspored nastave; Predmeti → aktivni predmeti, Svi predmeti; Napredak → Pregled, Sesije; Postavke → Sve postavke,
Akademski kalendar, Dokumenti (+ Povezani kalendari i Predlošci sesije kad stignu). Historija razgovora je u chatu. **Mrvice (odluka nakon Sprinta 9b):** svaki ekran osim onboardinga, sesije u toku i forme kraja sesije ima isti prvi red (logo, AI, ☰). Ispod glavnih ekrana (Danas, Plan, Predmeti, Napredak, Chat) je drugi red: ‹ (nazad odakle si došla, bez historije jedan nivo gore) i putanja po mjestu u appu, npr. „Predmeti › Signali › Knjiga“; svaka mrvica iznad ekrana je link. Ekrani više nemaju svoje ‹ dugme. Sesija se pokreće iz kartice
"Sljedeće" (dugme Počni) ili iz chata.

## Ekrani po toku
- Onboarding (8 koraka, jedna komponenta sa stanjem `step`; svaki fajl je isti ekran na drugom koraku):
  Onboarding (ime, jezik) → OnboardingUvoz (akademski kalendar, raspored, iCal, "nemam ništa") → OnboardingRitam
  → OnboardingDani (sedmica sa vremenskom osom, šrafirana nastava) → OnboardingMaksimum (klizači, "To je 17h sedmično")
  → OnboardingPauze (predložak sesije, Standardno 50/15) → OnboardingPredmet (gruba veličina gradiva) → OnboardingSedmica.
  Svaki korak se preskače; preskočeni ostaju kao checklist na DanasPrazno.
- Danas i asistent: Danas (sedmica nastave, brze akcije, jedna kartica akcije + "Još N prijedloga", "Zašto ovako danas"),
  DanasNeMogu (toast Poništi), ImamSamo (15/30/45/60 min), Chat, ChatDokumenti (odgovor sa citatom, prijedlog uvoza),
  ChatPrilog (Daj dokument: uslikaj, slika, PDF, tekst), DanasPrazno (checklist), DanasSlobodno, KrenimoIspocetka
- Sesija: PokreniSesiju (koliko vremena imaš, predložak) → Sesija ("Ometena sam", + Kartica) → KrajSesije
  ("Do koje stranice", status jedinice se tapom mijenja) / KrajSesijeFokus (razlozi kad je fokus Slab) → RecallGate;
  ProvjeraZnanja → ProvjeraSazetak; Sesije (historija po danima, "ručno") → SesijaDetalj (segmenti, uredi ocjene, obriši)
- Plan (**odluka nakon Sprinta 9b:** Kalendar i Satnica su jedan kalendar sa pogledima Dan, default i lijevo, i Mjesec; Dan je vremenska osa Satnice sa nastavom, zauzetošću i blokovima, „Vrati predloženo“ i „Dodaj blok“): Plan (Mjesec), PlanDan (Dan: pilule dana, vremenska osa, nastava i Google zauzetost šrafirano),
  PlanDanTermin (detalji termina nastave), Satnica (vremena automatski, pomjeren blok = ručni), Replan, Dostupnost, Raspored,
  UrediBlokNovi / Uredi / Obrisi. Zaglavlje Plana ima Dostupnost i Raspored.
- Predmeti: Predmeti, Predmet (Cilj: koliko ti je bitan, željena ocjena, kad kreće učenje, pojačanje ×; zaostatak u jedinici
  izvora; Bodovi i ocjena; popravni ugniježđen ispod ispita; Sesije), PredmetKampanja, NoviPredmet / NoviPredmetNapredno
  (imena umjesto brojeva prioriteta, nudge "Za 9 obično treba Važan", "Datum nije objavljen", gruba veličina gradiva),
  IspitSheet (tip, rok umjesto datuma, bodovi, prag, uslov za izlazak, samo ako zatreba, popravni),
  BodoviOcjena (imam / najviše moguće / za ocjenu 6–10), SkalaOcjena (za sve predmete / samo ovaj), Izvor, Jedinica, DokleSmoStigli
- Akademski kalendar i uvoz: AkademskiKalendar (Nastava, Ispitni periodi, Neradni dani), UvozPregled (novo / izmijenjeno /
  ostaje, preskoči po stavci), DodajIzvor → Parsiranje → ObimIspita
- Napredak i integracije: Napredak (sati po danu, prognoza kao raspon + šansa, procjena ocjene, bodovi po predmetima,
  "Kad ti učenje ide" mapa termina + prijedlog avoid_slot, poređenje predložaka, strategist, jačina po temama),
  Checkin (sedmični check-in), Postavke (granica dana, akademski kalendar, povezani kalendari, skala, predlošci,
  notifikacije, privatnost refleksija, izvoz CSV za Anki / JSON / ICS), PovezaniKalendari, DodajKalendar, Prijava

## Bez maskote
Nema maskote ni ilustracija na njenom mjestu: prazna stanja (DanasPrazno, DanasSlobodno) su samo tekst i dugme.
Male staklene indigo pločice sa bijelom linijskom ikonom ostaju samo kao ikone uz naslove kartica (strategist, kraj sesije).

## Odluke pri implementaciji redizajna (v0.7.2)
- Redizajn mijenja izgled postojećih ekrana. Elementi za funkcije koje još ne postoje (pretraga i notifikacije u zaglavlju Danas,
  plan i satnica u chatu, „Zašto ovako danas", prognoza, mapa termina, check-in…) dolaze u sprintu kojem pripadaju; pretraga je od oktobra 2026 u PRD-u (Sprint 12).
- Do schedulera (Sprint 9b) kartica „Sljedeće" na Danas nudi slobodnu sesiju (Počni → PokreniSesiju); dok sesija traje, ista kartica
  pokazuje sesiju u toku i vraća u nju.
- **Nakon Sprint 9b:** dan bez bloka više nije poseban prazan ekran (DanasSlobodno): Danas zadržava fokus traku, a kartica „Sljedeće“ kaže „Danas nema plana“, sljedeći blok (sutra ili kasnije) i nudi slobodnu sesiju (uz „Predmeti“ kad plan nema gradiva). Tako se ekran ne mijenja dok se plan učitava. Kartice ispita imaju „za X dana“ ispod datuma (od Sprinta 12 u redu datuma, vidi ispod); PokreniSesiju uz čipove nudi „+ Predmet“ i „+ Izvor“.
- Ekrani preko cijelog ekrana i dalje imaju ljepljivo zaglavlje sa `env(safe-area-inset-top)`, a svaki sheet ima ×.

## Odluke nakon v0.10.0 (oktobar 2026, Sprint 12)
PRD „Navigacija, pretraga, teme i geste“. Vodeći princip: manje odluka (default → jedan tap → tek onda postavka).
- **Prvi red je ljepljiv** na svim ekranima sa prvim redom: `sticky top-0` + `env(safe-area-inset-top)`. **Izmjena (oktobar 2026):** umjesto
  gradijenta platna sadržaj ispod reda se zamuti kao na iOS-u: `backdrop-filter: blur(20px) saturate(180%)` uz vrlo blag sloj boje platna
  (0.22, blur 40 px, saturate 190%, kao na iOS-u: sadržaj ostaje u boji, nije bjelkast), a donja ivica se gasi maskom (`mask-image: linear-gradient(to bottom, #000 75%, transparent)`), pa nema oštre linije. Logo, AI i
  ☰ ostaju oštri iznad zamućenja. Bez podrške za `backdrop-filter` ili uz „smanji prozirnost“: platno 0.92 bez blura. Mrvice skrolaju.
  Red: logo · AI · razmak · [pretraga ☰]. Pretraga i ☰ dijele jednu široku pilulu (88 × 44, ista pozadina kao isključeno AI dugme:
  `bg-white/30` + inset svjetlo), ikone ostaju boje teksta.
- **AI dugme** je samo ikona iskre u krugu 44 px, bez labela „AI“ i bez podvlake. Isključeno: `bg-white/30` + inset svjetlo, ikona
  `brand-accent`. Uključeno (u chatu): pozadina `glass-tint` (ista ljubičasta kao kartica „Sljedeće“ / sesija), ikona bijela.
  Boje pozadine i ikone zamijene mjesta; `aria-pressed` i `aria-label` „AI asistent“.
- **Meni:** naziv sekcije je link na glavnu stranicu sekcije, chevron desno je zasebno dugme 44 px koje otvara podstranice;
  podstranice se otvaraju animirano (visina, 200 ms), ne iskaču.
- **Motion sheetova:** BottomSheet je shadcn Drawer (`vaul`): ulazi odozdo krivom `cubic-bezier(0.32, 0.72, 0, 1)` ~400 ms
  (izlaz ~250 ms), ručka gore se može povući nadolje i zatvara sheet, scrim se gasi zajedno sa povlačenjem.
  `prefers-reduced-motion` → samo fade 150 ms.
- **Fokus kartica na Danas:** dva prstena kao u mockupu (80 px, debljina 9, track bijeli 0.6): vanjski r 32 plan danas (`brand-accent`),
  unutrašnji r 20 sedmica (pink deep); pored 2×2 statistika (Plan danas, Sedmica, Sljedeći ispit, Spremnost).
- **Kartice ispita (izmijenjeno poslije pregleda Sprinta 12):** kvadratne (`aspect-square`), redoslijed kao `Danas.dc.html`: gore datum (velika slova, boja predmeta) i ime predmeta 14/600 (jedan red), dolje % 22/600 („—“ bez izvora) i traka 5 px (radijus 3, track 0.65); sve iste. Dani do ispita se za sada ne prikazuju.
- **Swipe ulijevo** na redu liste: crveno „Obriši“ / sivo-ljubičasto „Arhiviraj“ / „Preskoči“ dugmad 72 px se otkrivaju ispod reda,
  red prati prst (otpor poslije širine dugmadi), puni swipe izvrši prvu akciju; uvijek toast Poništi. Ne počinje s lijeve ivice (iOS nazad).
  Dok je red otvoren, red i dugmad su jedna ravna traka (desni uglovi reda nisu zaobljeni, bez razmaka).
- **Blok na Danas:** tap otvara mali sheet „Započeti sesiju sada?“ (predmet, gradivo, trajanje, predložak; Počni kao `btn-primary`,
  ispod Uredi · Preskoči · Obriši). Nazad u sesiji samo izlazi (timer radi); „Završi“ uvijek otvara sheet Završi · Odbaci (crveno) · Nastavi učiti.
- **Plan kalendar kao iOS (oktobar 2026):** Dan je default i nema tabova Dan/Mjesec. Iznad pilula dana je pilula „‹ Oktobar 2026“ (crni tekst, lijevo,
  strelice sedmice desno) koja otvara Mjesec; tap na dan u Mjesecu vraća na Dan (nazad iz Mjeseca isto). Vremenska osa Dana je cijeli dan
  00–24 i otvara se na sada (danas), prvom bloku ili 08:00. Prazan dan nema napomenu „Nema nastave ovaj dan“.
- **Pretraga:** polje u `glass-sheet` panelu odozgo (kao meni), rezultati grupisani (Ekrani, Postavke, Predmeti, Izvori, Jedinice,
  Dokumenti), ikona grupe lijevo; prazno polje: nedavne pretrage.
- **Teme:** samo tokeni se mijenjaju po `[data-theme]` na `<html>` (brand, brand-strong, brand-accent, `glass-tint`, `btn-primary`,
  magla, platno, `theme-color`). Lavanda (default, sadašnje boje), Grafit (topla siva, akcent #4A4A55), Pijesak (bež, akcent #8A6A45),
  Kadulja (zelena, akcent #4F7A62), Okean (plava, akcent #3F6590); tačne vrijednosti se biraju u mockupu „Izgled“ uz kontrast ≥ 4.5:1.
  Boje predmeta ostaju iste u svim temama.
- Mockupi za Pretragu, Izgled (teme), sheet „Započeti sesiju sada?“, Podsjetnike i pregled plana i programa rade se na početku
  sprinta kojem pripadaju (Sprint 12 / 13), u istom stilu kao postojeći `.dc.html`.
- Mockupi Sprinta 12: `Pretraga.dc.html` (panel, nedavne, grupe, bez rezultata), `Izgled.dc.html` (Postavke → Opće → Izgled, 5 tema sa
  tačnim tokenima i izračunatim kontrastom) i `StartSesije.dc.html` (sheet „Započeti sesiju sada?“, „+ Dodaj blok“, BlockSheet
  „Zadrži ovo vrijeme“ / „Vrati planu“, nazad iz sesije). Statični su (bez `support.js`), više stanja na jednoj tabli kao `NavMeni.html`.
- **Odluke uz mockupe (oktobar 2026):** (1) Lavanda: svijetli kraj `glass-tint` je #645DB4 umjesto #6E67BE (bijeli tekst 4.09 → 4.64:1),
  sve ostalo ostaje; vrijednosti ostalih tema su u `Izgled.dc.html`. (2) Pretraga ima i grupu „Akcije“ (prva; otvara sheet: Više vremena
  ovaj dan, Imam još vremena) uz Ekrane, Postavke, Predmete, Ispite, Izvore, Jedinice i Dokumente. (3) Na AI bloku start sheet ima
  „Izbaci iz plana“, koje otvara postojeće pitanje „Obriši blok?“ iz Plana (kao u PRD-u).

## Sprint 13 (oktobar 2026)
PRD „Akademska godina i semestar“, „AI uvoz“ (plan i program, fakultet s interneta), „Materijali“, „Dan pred ispit“, „Podsjetnici i notifikacije“.
Statični mockupi (bez `support.js`), više stanja na jednoj tabli kao `StartSesije.dc.html`:
- `AkademskaGodina.dc.html`: Predmeti po semestru (trenutni otvoren, ostali sklopljeni ispod „Ranije“, „prenesen“), kartica „Nova akademska
  godina“, semestar na Novi predmet (trenutni izabran sam), onboarding 1b „Gdje studiraš?“ i nalaz s interneta u koraku „Šta već imaš?“,
  Postavke → Fakultet i godina (podaci, akademske godine, „Potraži na internetu“).
- `PlanIProgram.dc.html`: „Nađeno na internetu“ (link, oznaka godine, „provjeri godinu“), prazan nalaz → Dodaj PDF, pregled plana i programa
  po predmetu (literatura → izvori, teme i tempo, bodovanje → ispiti), novi predmet iz plana cijele godine, kalendar s interneta.
- `Materijali.dc.html`: Novi izvor „Odakle je sadržaj?“ (PDF, Google Drive, slika, ukucaj), PDF sa outline-om bez AI-ja, pregled jedinica,
  PDF bez outline-a (AI samo za stranice sadržaja), Drive folder → prezentacije, izvor sa „Otvori u Drive-u“.
- `DanPredIspit.dc.html`: kartica 3 dana prije (uz povećanje maksimuma), dva ispita zaredom, toast, prekidač u ExamSheetu, rezervisan dan u Plan → Dan.
- `Podsjetnici.dc.html`: Postavke → Notifikacije (pomaci, bez „Prvi blok dana“), onboarding „Pauze i podsjetnici“, notifikacije na Androidu
  (Započni / Preskoči, „Kasniš 15 min“, potvrda preskoka) i iPhoneu (bez dugmadi).
- **Odluke uz mockupe (oktobar 2026):** (1) Predmeti se grupišu po semestru (godina + semestar), ne po cijeloj godini. (2) Drive folder je jedan
  izvor, svaki PDF jedna jedinica. (3) „Kasniš 15 min“ nema svoj prekidač: ide uz podsjetnike (bar jedan pomak).
- **Poslije pregleda (oktobar 2026):** kartica „Sljedeće“ kad danas nema plana ima jedno dugme dole desno, „Dodaj sesiju“ (tok „Dodaj
  blok“: prijedlog plana, pa „Započeti odmah?“); slobodne sesije na kartici više nema (ostaje u chatu). Bez materijala dugme je „Dodaj materijal“.

## Sprint 17 — Napredak

- `SedmicaRetrovizor.dc.html`: odobren prije React implementacije (3. nov 2026). Sedmični pregled bez grafova, do tri uvida, predmeti u ogledalu, mapa termina, dva opcionalna osvrta i izuzeci za sljedeću sedmicu. Prsten za položen ispit ostaje postojeći, 120 px, bez maskote.

## Sprint 19 — Uvoz gotovog plana

`UvozPlana.html` (odobren 29. nov 2026; nije u canvasu): pregled sadržaja (moduli redom, novo / izmijenjeno / preskačem, citat uz broj, „~“ za procjenu iz budžeta modula, fiksni datumi), „Tvoji termini“ (preporučen izbor s jednim redom razloga, prekidač Moji termini / Hoot raspored, pin po terminu), kartice na Danas („N dan iza originalnog plana“, „Našla sam N termina učenja u kalendaru“) i ulazi (onboarding korak 7 „Imam svoj plan“, Plan → Uredi dan → „Uvezi plan“). Pin na bloku je postojeći izbor Fiksno / Automatski u UrediBlok.

`IspitIzaTebe.html` (Sprint 20, odobren 14. dec 2026; nije u canvasu): kartica „Kako je prošla?“ na Danas (Položila / Nisam / Još ne znam / Unesi bodove, toast s Poništi), kartica „Popravni ili integralni?“ (dva reda, jedan tap; bez izbora plan ide za bliži), „Dokle si stigla?“ (vršne jedinice u obimu aktivnih ispita, tap = „do pogl. X“; grubi izvor: čipovi Ništa / Četvrtinu / Pola / Većinu; „Ništa još“), sheet „Kako stojiš s tim?“ (Pročitala sam / Znam ga) i izbor za ispit s prošlim datumom u Novi predmet.
