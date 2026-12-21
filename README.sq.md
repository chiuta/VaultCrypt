# VaultCrypt

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · **Shqip** · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

**Versioni:** 3.2.3 · **Përditësimi i fundit:** 2026-11-22

**Statusi:** eksperimental · **Jashtë linje:** i plotë

Gjuhët e ndërfaqes: **Română, English, Français, Italiano, Español, Português (PT), Deutsch, Magyar**

**Drejtpërdrejt / demo:** https://chiuta.github.io/VaultCrypt/

![VaultCrypt — pamje ekrani](screenshot.en.png)

Enkriptim/dekriptim i skedarëve dhe i tekstit në shfletues, në një `index.html` të vetëm (8 gjuhë), plus një gjenerues fjalëkalimesh dhe shuma kontrolli.

## Si funksionon (nga kodi)
- Çelësi nxirret nga fjalëkalimi me PBKDF2-HMAC-SHA-256 (600 000 / 1 000 000 përsëritje; parazgjedhja "E lartë" = 600 000; niveli i fundit i përdorur gjatë vulosjes mbahet mend lokalisht në `localStorage`, çelësi `vaultcrypt.sec`), kripë e rastësishme prej 16 bajtësh.
- Enkriptim AES-256-GCM (Web Crypto) me IV të rastësishëm 12 bajtësh; koka e kontejnerit (39 bajtë) autentikohet si të dhëna shtesë.
- Formati `.vault` (numri magjik `VCRYPT`, versioni 1/2, dhe 3 për nivelet opsionale Argon2id) ose një bllok teksti "i blinduar" (armored) për mesazhe.
- Fjalëkalimet e gjeneruara përdorin `crypto.getRandomValues`. Shumat e kontrollit: SHA-256/384/512 dhe SHA-1 (SHA-1 është i dobët; përdoreni vetëm për të verifikuar integritetin e skedarëve, jo për siguri).

## Detaje kriptografike dhe formati i skedarit (lexuar nga kodi, 3.1.0)

> **Nuk është audituar në mënyrë të pavarur.** Skema më poshtë është dokumentuar saktësisht ashtu siç e zbaton kodi aktual. Është një përshkrim, jo një garanci sigurie, dhe nuk është shqyrtuar nga një kriptograf i jashtëm.

> **Shqyrtim kodi nga një AI, jo auditim.** Një shqyrtim kriptografik i kodit u krye nga Claude (AI) me kërkesë: shihni [`docs/REVIZUIRE-CRIPTO.md`](docs/REVIZUIRE-CRIPTO.md) (në rumanisht, me një përmbledhje në anglisht në krye) për modelin e kërcënimeve, çfarë u kontrollua, gjetjet sipas rëndësisë, çfarë nuk mund të verifikohej dhe kufizimet. **Nuk** është një auditim i pavarur, nuk e zëvendëson një të tillë dhe nuk deklaron që aplikacioni është i sigurt. Versioni 3.1.1 korrigjon tri difekte të vogla të gjetura në këtë shqyrtim pa ndryshuar formatin e skedarit.

**Nxjerrja e çelësit (KDF)**
- Algoritmi i parazgjedhur: **PBKDF2** me HMAC-SHA-256 (Web Crypto `deriveKey`); kontejnerët v1/v2 nuk ndryshojnë. Që nga 3.1.0 ekziston edhe një nivel **opsional Argon2id** (shih më poshtë); scrypt nuk përdoret.
- Përsëritjet: **600 000** ("E lartë", parazgjedhja) ose **1 000 000** ("Paranojak"). Numri ruhet në kokën e kontejnerit; gjatë hapjes pranohen vlera nga 1 deri në 10 000 000 (çdo gjë tjetër refuzohet që një kokë e manipuluar të mos ngrijë shfletuesin). Kontejnerët më të vjetër mund të kenë numra më të ulët (p.sh. 310 000) dhe prapë hapen.
- Kripa: 16 bajtë të rastësishëm (`crypto.getRandomValues`), e re për çdo kontejner.
- Frazëkalimi: bajtët UTF-8 të tekstit saktësisht siç u shtyp, **pa normalizim Unicode** (kopja rezervë `.fff.json`, një veçori e veçantë, normalizon në NFC). Minimumi 4 karaktere; nën 12 aplikacioni paralajmëron dhe kërkon një "Vulos gjithsesi" të qartë.
- Çelësi i nxjerrë: AES-256, i paeksportueshëm.

**Enkriptimi**
- **AES-256-GCM** (Web Crypto), IV i rastësishëm 12 bajtësh, etiketë autentikimi 128-bitëshe (parazgjedhja e Web Crypto; kodi nuk e vendos `tagLength`).
- Të dhënat shtesë të autentikuara (AAD): e gjithë koka 39-bajtëshe në tekst të qartë, kështu që ndryshimi i numrit të përsëritjeve, i kripës ose i IV-së e bën dekriptimin të dështojë.
- Një frazëkalim i gabuar dhe një skedar i dëmtuar ose i manipuluar japin të njëjtin dështim GCM; aplikacioni nuk mund t'i dallojë.

**Struktura e kontejnerit `.vault` (versioni 2; të njëjtët bajtë përdoren për bllokun e tekstit "të blinduar")**

| Bajtët | Përmbajtja |
|---|---|
| 0-5 | numri magjik `VCRYPT` (`56 43 52 59 50 54`) |
| 6 | versioni (`2`; kontejnerët e versionit `1` lexohen ende) |
| 7-10 | përsëritjet PBKDF2, 32-bit pa shenjë, big-endian |
| 11-26 | kripa, 16 bajtë |
| 27-38 | IV, 12 bajtë |
| 39+ | teksti i enkriptuar AES-GCM i ndjekur nga etiketa 16-bajtëshe |

Teksti i qartë para enkriptimit (v2): `file count` (uint16 BE), pastaj për çdo skedar `name length` (uint16 BE), `name` (UTF-8), `data length` (uint32 BE), `data`. Kufijtë në format: 65 535 skedarë, 65 535 bajtë për emër, nën 4 GiB për skedar; vetë aplikacioni ndalon rreth 400 MB për veprim. Versioni 1: një skedar i vetëm, `name length` (uint16 BE) + `name` + të dhënat. Për një mesazh teksti, hyrja e vetme ka emër bosh.

**Blloku i tekstit "i blinduar" (armored)**: `-----BEGIN VAULTCRYPT MESSAGE-----`, kontejneri në Base64 i mbështjellë në 64 karaktere, `-----END VAULTCRYPT MESSAGE-----`.

**Çfarë nuk fsheh kontejneri**: madhësinë e tij (gjatësia e tekstit të enkriptuar zbulon gjatësinë e tekstit të qartë; nuk ka mbushje), numrin e përsëritjeve dhe faktin që është kontejner VaultCrypt (bajtët magjikë). Emrat e skedarëve dhe numri i skedarëve gjenden në pjesën e enkriptuar. Nuk ka kompresim, skedar çelësi dhe as rikuperim.

**Pjesët e rikuperimit (Shamir, skeda "Shares")**: ndajnë vetëm frazëkalimin (ose një sekret tjetër të shkurtër, deri në 1024 bajtë), nuk e ndryshojnë formatin e kontejnerit. Shamir (k, n) mbi GF(2^8) me polinomin AES 0x11B, koeficientë të rinj të rastësishëm nga `crypto.getRandomValues`, n deri në 16, x = 1..n. Sekreti mbushet në shumëfish të 64 bajtëve dhe një etiketë kontrolli 4-bajtëshe (SHA-256 e `"VCS1"` plus pjesës së mbushur) ndahet bashkë me të. Teksti i pjesës: `VCS1:` + grupe Base32 (edhe si kod QR), me një CRC që zbulon vetëm gabimet e shtypjes. Pjesët **nuk janë të enkriptuara**: kushdo që ka k prej tyre mund ta rindërtojë sekretin.

**Kopja rezervë e enkriptuar e të dhënave të aplikacionit (`.fff.json`, fff-kit)**: PBKDF2-HMAC-SHA-256 me 600 000 përsëritje (të pranuara në import: 100 000 deri 5 000 000), kripë 16 bajtë, AES-256-GCM me IV 12 bajtë, AAD `fff-bundle-enc|1|<app slug>`, frazëkalimi i normalizuar në NFC, minimumi 12 karaktere. Zarfi JSON: `format`, `schema`, `app`, `kdf`, `iter`, `salt`, `iv`, `ct` (Base64).

**Argon2id opsional (3.1.0, `.vault` versioni 3 i ri)**
- Zgjidhet te "Niveli i sigurisë": *Argon2id - 64 MiB, 3 kalime* ose *256 MiB, 3 kalime* (paralelizëm 1). Argon2id është i rëndë në memorie (memory-hard), prandaj është më i ngadaltë dhe kërkon RAM; ekzekutohet në JavaScript (matur në mjedisin tonë provë: rreth 3 s për 64 MiB në Node dhe rreth 10 s në Chromium pa ndërfaqe; telefonat realë nuk u testuan dhe mund të jenë më të ngadaltë, dhe 256 MiB mund të dështojë në pajisje me pak memorie).
- Çelësi = Argon2id (RFC 9106, versioni 0x13, pa sekret/të dhëna të lidhura) i frazëkalimit UTF-8 dhe i kripës 16-bajtëshe, dalje 32 bajtë, e përdorur drejtpërdrejt si çelës AES-256-GCM. Parazgjedhja mbetet PBKDF2.
- Koka e **versionit 3 = 44 bajtë**: bajtët 0-38 si në versionin 2, përveç bajtit 6 = `3` dhe bajtëve 7-10 = numri i kalimeve *t*; bajtët 39-42 = memoria në KiB (uint32 BE); bajti 43 = paralelizmi *p*. AAD = e gjithë koka 44-bajtëshe; teksti i enkriptuar + etiketa 16-bajtëshe fillojnë te bajti 44. Gjatë hapjes, kufijtë zbatohen para çdo nxjerrjeje: *t* 1-20, *p* 1-16, memoria nga 8p KiB deri 1 GiB (një kokë e manipuluar nuk mund të kërkojë më shumë).
- Përputhshmëria: kontejnerët v1/v2 (PBKDF2) hapen ende dhe prodhohen ende nga nivelet PBKDF2; **kopjet më të vjetra të aplikacionit nuk mund të hapin v3** (e refuzojnë versionin e panjohur).
- Zbatimi: Argon2id + BLAKE2b kompakt i yni në të njëjtin skedar (pa bibliotekë). I verifikuar nga `tests/argon2.test.mjs`: vektorët zyrtarë të testimit të RFC 9106 (Argon2d, Argon2i, Argon2id), BLAKE2b përballë zbatimit të Node dhe shembullit të RFC 7693, zbatimi referencë argon2-cffi (Python, nëse është i instaluar) për p = 1 dhe 2, një kontejner v1/v2 i ndërtuar në mënyrë të pavarur me `node:crypto` që hapet ende, një kontejner v3 i ndërtuar në mënyrë të pavarur (çelësi nga argon2-cffi, AES-GCM nga `node:crypto`) që hapet, dhe koka të manipuluara/absurde që refuzohen. **Ky është rezultat testi, jo auditim**: zbatimi ende nuk është shqyrtuar në mënyrë të pavarur dhe nuk është testuar për kanale anësore (JavaScript nuk jep garanci kohe konstante).

**Planifikuar / e pakryer**: një auditim i pavarur sigurie (kërkon një ekspert të jashtëm). Argon2id është zbatuar si opsion (3.1.0); nuk është parazgjedhja.

## Paralajmërime
- **Nuk është audituar në mënyrë të pavarur.** Kod i shkruar nga një autor i vetëm, pa auditim të jashtëm sigurie; mos e përdorni si mbrojtjen e vetme për të dhëna kritike.
- **Fjalëkalim i humbur = të dhëna të humbura.** Nuk ka rikuperim. Mbani kopje rezervë dhe ruajeni fjalëkalimin në një vend të sigurt.
- Fjalëkalimi mbetet në memorien e shfletuesit gjatë gjithë seancës; një pajisje e kompromentuar (malware, zgjerime) e zhvlerëson mbrojtjen.

## Të dhënat dhe privatësia
Asnjë kërkesë rrjeti: faqja ka një CSP me `connect-src 'self'`, dhe `fetch`/`XMLHttpRequest`/`sendBeacon` janë të bllokuara në kod (regjistri "Privacy audit" në faqe). Pa telemetri, pa shkronja ose skriptë të jashtëm. Kontrolluar në testet e vetë projektit (nuk është auditim i pavarur): 0 kërkesa të jashtme gjatë ngarkimit. Lidhjet e vetme të jashtme janë ato në fund të faqes dhe në dritaren "Rreth": hapen vetëm me klikim.

## Kufizime
Skedarët lexohen tërësisht në memorie (disa herë gjatë enkriptimit): kufiri praktik është 400 MB për veprim (testuar: 380 MB në rregull, ≈860 MB ngrin skedën). Për skedarë më të mëdhenj, përdorni një mjet desktop.

CSP nuk lejon më `'unsafe-inline'` për skriptet: skripti i vetëm i faqes autorizohet nga një hash SHA-256 në etiketën meta të CSP (hash-i duhet rillogaritur pas çdo ndryshimi të skriptit), dhe përpunuesit inline u zëvendësuan me delegim ngjarjesh. Stilet inline mbeten të lejuara. Skedarët e mëdhenj përpunohen tërësisht në memorie.

## Licenca
MIT, sipas kokës së `index.html`; shihni `LICENSE`.

Kontroll i brendshëm (nuk është auditim i pavarur): 2026-10-10

## Historiku / Regjistri i ndryshimeve

### 3.1.1 — 2026-10-28
- Shqyrtim kriptografik i kodit nga Claude (AI), me kërkesë - **nuk është auditim i pavarur**: raporti te `docs/REVIZUIRE-CRIPTO.md`. Korrigjime (formati i skedarit pa ndryshim, skedarët 3.0.1/3.1.0 hapen ende): kontroll i rreptë i kufijve të ngarkesës së dekriptuar; Ctrl+Enter nuk nis më nxjerrje çelësi që mbivendosen; një frazëkalim i dobët i konfirmuar nuk ruhet më në një ndryshore globale. Teste të reja `tests/cripto.test.mjs`, `tests/cripto-ui.mjs`.

### 2.2.5 — 2026-10-22
- fff-kit 1.1.4: objektivat e prekjes dhe madhësia minimale e tekstit; objektivat e prekjes/teksti u korrigjuan

### 2.2.4 — 2026-10-22
- fff-kit 1.1.2: PBKDF2 me 600 000 përsëritje, mbrojtje kundër clickjacking.

### 2.2.3 — 2026-10-22
- Siguria: frazëkalimet më të shkurtra se 12 karaktere nuk pranohen më në heshtje: aplikacioni shfaq një paralajmërim (i përkthyer në të 8 gjuhët) dhe kërkon konfirmimin e qartë "Vulos gjithsesi". Minimumi absolut mbetet 4 karaktere.

### 2.2.2 — 2026-10-22
- etiketa e aksesueshmërisë e zgjedhësit të gjuhës dhe termi "të dhëna shtesë të autentikuara" (AAD) në seksionin "Rreth" tani janë përkthyer në të gjitha gjuhët.

### 2.2.1 — 2026-10-22
- Titulli, etiketat meta, paralajmërimi i sigurisë në fund të faqes dhe aria-label tani ndjekin gjuhën e ndërfaqes; përshkrimi i panelit fff-kit është lokalizuar.

### 2.1.0 — 2026-10-14
- Kopje rezervë e të dhënave dhe etiketim (fff-kit).

### 12 tetor 2026 (v2.0.4)
- 2.0.4 — 2026-10-12: versioni dhe data e përditësimit të fundit shfaqen në aplikacion

### 11 tetor 2026 (v2.0.3)
- Skedarë të mëdhenj: testuar realisht (Chromium, jashtë linje) — 120 MB dhe 380 MB vulosen dhe hapen identikisht (≈5 s secili me 310 000 përsëritje), por te ≈860 MB skeda ngrin gjatë shkarkimit. Prandaj, nga 150 MB shfaqet një shënim "të dhëna të mëdha" gjatë veprimit, dhe mbi 400 MB aplikacioni refuzon me një mesazh të qartë (në vend që të ngrijë skedën); gabimet e memories kanë mesazhin e tyre, në të 6 gjuhët. Kufiri vlen edhe për hapjen.
- Versioni v2.0.3 në fund të faqes.

### 11 tetor 2026 (v2.0.2)
- Tregues i drejtpërdrejtë "fjalëkalimet përputhen / ende nuk përputhen" poshtë fushës së konfirmimit (`role=status`) dhe paralajmërim për Caps Lock te fushat e fjalëkalimit, në të 6 gjuhët; Ctrl/Cmd+Enter për veprimin ekzistonte tashmë. Testuar jashtë linje me CSP aktiv: 0 gabime, axe 0.

### 11 tetor 2026 (v2.0.1)
- Një bllok i "blinduar" i modifikuar/i cunguar (base64 i pavlefshëm, por me shënuesit e pranishëm) tani shfaq një mesazh të veçantë integriteti ("i dëmtuar ose i paplotë"), në të 6 gjuhët, në vend të "nuk u gjet bllok i blinduar i vlefshëm"; një modifikim që e mban base64 të vlefshëm prapë jep "fjalëkalim i gabuar ose kontejner i manipuluar".
- CSP: u hoq `'unsafe-inline'` nga `script-src` (hash SHA-256 për skriptin e vetëm); 26 përpunuesit inline u zëvendësuan me delegim ngjarjesh; testuar me CSP aktiv.
- Përmbajtja është e mbështjellë në `<main>` (axe: 0 shkelje); niveli i parazgjedhur "I lartë" dokumentohet shprehimisht (mbajtja mend e nivelit të fundit shpjegon një "Të balancuar" të mundshëm kur rihapet).
- Versioni v2.0.2 në fund të faqes.
