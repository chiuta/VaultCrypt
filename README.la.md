# VaultCrypt

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · **Latina**

**Versio:** 3.2.3 · **Ultima renovatio:** 2026-11-22

**Status:** experimentalis · **Sine retiali (offline):** plene

Linguae interfaciei: **Română, English, Français, Italiano, Español, Português (PT), Deutsch, Magyar**

**In vivo / specimen:** https://chiuta.github.io/VaultCrypt/

![VaultCrypt — imago ecrani](screenshot.en.png)

Cryptatio et decryptatio fasciculorum et textuum in navigatro, in uno `index.html` (8 linguae), una cum generatore signorum arcanorum et summis probationis (checksums).

## Quomodo operatur (ex codice)
- Clavis ex signo arcano derivatur per PBKDF2-HMAC-SHA-256 (600 000 / 1 000 000 iterationes; praedefinitum "Altum" = 600 000; ultimus gradus in obsignando adhibitus localiter in `localStorage` servatur, clave `vaultcrypt.sec`), sale fortuito 16 octetorum.
- Cryptatio AES-256-GCM (Web Crypto) cum IV fortuito 12 octetorum; caput continentis (39 octeti) tamquam data additicia authenticatur.
- Forma `.vault` (numerus magicus `VCRYPT`, versio 1/2, et 3 pro gradibus Argon2id optionalibus) vel truncus textualis "armatus" pro nuntiis.
- Signa arcana generata utuntur `crypto.getRandomValues`. Summae probationis: SHA-256/384/512 et SHA-1 (SHA-1 infirmum est; eo utere solum ad integritatem fasciculorum verificandam, non ad securitatem).

## Singula cryptographica et forma fasciculi (ex codice lecta, 3.1.0)

> **Non ab externis examinatum.** Schema infra exacte ita describitur ut codex currens id exsequitur. Descriptio est, non securitatis promissio, nec a cryptographo externo recensita est.

> **Recensio codicis ab AI, non examen.** Recensionem codicis cryptographici Claude (AI) rogatu fecit: vide [`docs/REVIZUIRE-CRIPTO.md`](docs/REVIZUIRE-CRIPTO.md) (Romanice, cum summario Anglico in principio) pro exemplari minarum, rebus inspectis, inventis secundum gravitatem, rebus quae verificari non potuerunt, et limitibus. **Non** est examen independens, nec examen substituit, nec applicationem securam esse declarat. Versio 3.1.1 tres parvos defectus in illa recensione repertos corrigit, forma fasciculi non mutata.

**Derivatio clavis (KDF)**
- Algorithmus praedefinitus: **PBKDF2** cum HMAC-SHA-256 (Web Crypto `deriveKey`); contenentia v1/v2 immutata manent. Ab 3.1.0 adest etiam gradus **Argon2id optionalis** (vide infra); scrypt non adhibetur.
- Iterationes: **600 000** ("Altum", praedefinitum) vel **1 000 000** ("Paranoicum"). Numerus in capite continentis condicitur; in aperiendo valores ab 1 ad 10 000 000 accipiuntur (aliud omne respuitur, ne caput confictum navigatrum congelet). Contenentia antiquiora numeros minores ferre possunt (e.g. 310 000) et tamen aperiuntur.
- Sal: 16 octeti fortuiti (`crypto.getRandomValues`), novus pro quoque continente.
- Signum arcanum (passphrase): octeti UTF-8 textus exacte ut inscriptus est, **sine normalizatione Unicode** (exemplar subsidiarium `.fff.json`, functio separata, in NFC normalizat). Minimum 4 characteres; infra 12 applicatio monet et "Obsigna nihilominus" expresse postulat.
- Clavis derivata: AES-256, non extrahibilis.

**Cryptatio**
- **AES-256-GCM** (Web Crypto), IV fortuitum 12 octetorum, nota authenticationis 128 bitorum (praedefinitum Web Crypto; codex `tagLength` non ponit).
- Data additicia authenticata (AAD): totum caput apertum 39 octetorum, ita ut mutatio numeri iterationum, salis vel IV decryptationem frustret.
- Signum arcanum erroneum et fasciculus laesus vel adulteratus eundem defectum GCM praebent; applicatio eos discernere non potest.

**Dispositio continentis `.vault` (versio 2; idem octeti pro trunco textuali armato adhibentur)**

| Octeti | Contentum |
|---|---|
| 0-5 | numerus magicus `VCRYPT` (`56 43 52 59 50 54`) |
| 6 | versio (`2`; continentia versionis `1` adhuc leguntur) |
| 7-10 | iterationes PBKDF2, numerus integer sine signo 32 bitorum, big-endian |
| 11-26 | sal, 16 octeti |
| 27-38 | IV, 12 octeti |
| 39+ | textus cryptatus AES-GCM, quem sequitur nota 16 octetorum |

Textus apertus ante cryptationem (v2): `file count` (uint16 BE), deinde pro quoque fasciculo `name length` (uint16 BE), `name` (UTF-8), `data length` (uint32 BE), `data`. Limites in forma: 65 535 fasciculi, 65 535 octeti per nomen, minus quam 4 GiB per fasciculum; applicatio ipsa circa 400 MB per operationem desinit. Versio 1: unus fasciculus, `name length` (uint16 BE) + `name` + data. Pro nuntio textuali unica inscriptio nomen vacuum habet.

**Truncus textualis armatus**: `-----BEGIN VAULTCRYPT MESSAGE-----`, continens in Base64 ad 64 characteres in lineas divisus, `-----END VAULTCRYPT MESSAGE-----`.

**Quae continens non celat**: magnitudinem suam (longitudo textus cryptati longitudinem aperti revelat; nulla est complementatio), numerum iterationum, et factum eum esse continentem VaultCrypt (octeti magici). Nomina fasciculorum et numerus fasciculorum intra partem cryptatam sunt. Nulla est compressio, nullus fasciculus clavis, nulla recuperatio.

**Partes recuperationis (Shamir, tabula "Shares")**: solum signum arcanum (vel aliud secretum breve, usque ad 1024 octetos) dividunt; formam continentis non mutant. Shamir (k, n) super GF(2^8) cum polynomio AES 0x11B, coefficientibus recenter fortuitis ex `crypto.getRandomValues`, n usque ad 16, x = 1..n. Secretum ad multiplum 64 octetorum complementur, et nota verificationis 4 octetorum (SHA-256 ex `"VCS1"` plus parte complementata) cum eo partitur. Textus partis: `VCS1:` + greges Base32 (etiam ut codex QR), cum CRC quod solum errores scribendi deprehendit. Partes **non cryptantur**: quicumque k earum tenet, secretum reficere potest.

**Exemplar subsidiarium cryptatum datorum applicationis (`.fff.json`, fff-kit)**: PBKDF2-HMAC-SHA-256 cum 600 000 iterationibus (in importando accipiuntur: 100 000 ad 5 000 000), sal 16 octetorum, AES-256-GCM cum IV 12 octetorum, AAD `fff-bundle-enc|1|<app slug>`, signum arcanum in NFC normalizatum, minimum 12 characteres. Involucrum JSON: `format`, `schema`, `app`, `kdf`, `iter`, `salt`, `iv`, `ct` (Base64).

**Argon2id optionalis (3.1.0, nova versio 3 fasciculi `.vault`)**
- Eligitur in "Gradu securitatis": *Argon2id - 64 MiB, 3 transitus* vel *256 MiB, 3 transitus* (parallelismus 1). Argon2id memoriam durum postulat (memory-hard), ergo tardius est et RAM requirit; in JavaScript currit (in nostro campo probationis mensum: circa 3 s pro 64 MiB in Node et circa 10 s in Chromium sine interfacie; telephona vera non probata sunt et tardiora esse possunt, et 256 MiB in machinis memoriae parvae deficere potest).
- Clavis = Argon2id (RFC 9106, versio 0x13, sine secreto/datis associatis) signi arcani UTF-8 et salis 16 octetorum, exitus 32 octetorum, directe ut clavis AES-256-GCM adhibita. Praedefinitum manet PBKDF2.
- Caput **versionis 3 = 44 octeti**: octeti 0-38 ut in versione 2, excepto octeto 6 = `3` et octetis 7-10 = numero transituum *t*; octeti 39-42 = memoria in KiB (uint32 BE); octetus 43 = parallelismus *p*. AAD = totum caput 44 octetorum; textus cryptatus + nota 16 octetorum ab octeto 44 incipiunt. In aperiendo limites ante quamlibet derivationem exiguntur: *t* 1-20, *p* 1-16, memoria 8p KiB ad 1 GiB (caput confictum plus petere non potest).
- Compatibilitas: continentia v1/v2 (PBKDF2) adhuc aperiuntur et a gradibus PBKDF2 adhuc producuntur; **exemplaria antiquiora applicationis v3 aperire non possunt** (versionem ignotam respuunt).
- Exsecutio: Argon2id + BLAKE2b compactum proprium in eodem fasciculo (sine bibliotheca). Verificata per `tests/argon2.test.mjs`: vectores probationis officiales RFC 9106 (Argon2d, Argon2i, Argon2id), BLAKE2b contra exsecutionem Node et exemplum RFC 7693, exsecutio exemplaris argon2-cffi (Python, si instructa est) pro p = 1 et 2, continens v1/v2 independenter cum `node:crypto` constructum quod adhuc aperitur, continens v3 independenter constructum (clavis ex argon2-cffi, AES-GCM ex `node:crypto`) quod aperitur, et capita adulterata/absurda quae respuuntur. **Hoc est eventus probationis, non examen**: exsecutio adhuc non est independenter recensita nec de canalibus lateralibus probata (JavaScript nullam garantiam temporis constantis praebet).

**Destinatum / non factum**: examen securitatis independens (peritum externum requirit). Argon2id ut optio exsecutum est (3.1.0); non est praedefinitum.

## Admonitiones
- **Non ab externis examinatum.** Codex ab uno auctore scriptus, sine examine securitatis externo; ne eo ut sola protectione datorum criticorum utaris.
- **Signum arcanum amissum = data amissa.** Nulla est recuperatio. Exemplaria subsidiaria serva et signum arcanum in loco tuto repone.
- Signum arcanum in memoria navigatri per totam sessionem manet; machina compromissa (malware, extensiones) protectionem vincit.

## Data et secretum
Nullae petitiones retiales: pagina CSP habet cum `connect-src 'self'`, et `fetch`/`XMLHttpRequest`/`sendBeacon` in codice interclusa sunt (acta "Privacy audit" in pagina). Nulla telemetria, nullae fontes vel scripta externa. In probationibus ipsius proiecti verificatum (non examen independens): 0 petitiones externae in onerando. Solae nexus externi sunt qui in pede paginae et in fenestra "About" insunt (solum in clicando aperiuntur).

## Limitationes
Fasciculi toti in memoriam leguntur (pluries in cryptando): limes practicus 400 MB per operationem (probatum: 380 MB bene, ≈860 MB tabulam congelat). Pro fasciculis maioribus instrumento mensae operariae utere.

CSP iam `'unsafe-inline'` pro scriptis non permittit: unicum scriptum paginae per SHA-256 hash in tag meta CSP auctoratur (hash post quamlibet scripti mutationem recomputandus est), et tractatores inline per delegationem eventuum substituti sunt. Styli inline permissi manent. Fasciculi magni toti in memoria tractantur.

## Licentia
MIT, secundum caput fasciculi `index.html`; vide `LICENSE`.

Verificatio interna (non examen independens): 2026-10-10

## Historia / Index mutationum

### 3.1.1 — 2026-10-28
- Recensio codicis cryptographici a Claude (AI), rogatu - **non examen independens**: relatio in `docs/REVIZUIRE-CRIPTO.md`. Correctiones (forma fasciculi non mutata, fasciculi 3.0.1/3.1.0 adhuc aperiuntur): verificatio stricta limitum oneris decryptati; Ctrl+Enter iam derivationes clavis imbricatas non incipit; signum arcanum debile confirmatum iam in variabili globali non servatur. Novae probationes `tests/cripto.test.mjs`, `tests/cripto-ui.mjs`.

### 2.2.5 — 2026-10-22
- fff-kit 1.1.4: areae tactus et magnitudo textus minima; areae tactus/textus correctae

### 2.2.4 — 2026-10-22
- fff-kit 1.1.2: PBKDF2 600 000 iterationes, protectio contra clickjacking.

### 2.2.3 — 2026-10-22
- Securitas: signa arcana breviora quam 12 characteres iam tacite non accipiuntur: applicatio admonitionem ostendit (in omnes 8 linguas translatam) et confirmationem expressam "Obsigna nihilominus" postulat. Minimum absolutum manet 4 characteres.

### 2.2.2 — 2026-10-22
- etiquetta accessibilitatis selectoris linguae et terminus "data additicia authenticata" (AAD) in sectione About nunc in omnes linguas translata sunt.

### 2.2.1 — 2026-10-22
- Titulus, tags meta, admonitio securitatis in pede et aria-labels nunc linguam interfaciei sequuntur; descriptio tabulae fff-kit localizata est.

### 2.1.0 — 2026-10-14
- Exemplar subsidiarium datorum et etiquettatio (fff-kit).

### 12 October 2026 (v2.0.4)
- 2.0.4 — 2026-10-12: versio et dies ultimae renovationis in applicatione monstrantur

### 11 October 2026 (v2.0.3)
- Fasciculi magni: vere probati (Chromium, sine retiali) — 120 MB et 380 MB identice obsignantur et resignantur (≈5 s utrumque ad 310 000 iterationes), sed ad ≈860 MB tabula in deponendo congelat. Quapropter, a 150 MB, nota "datorum magnorum" in operatione apparet, et supra 400 MB applicatio nuntio claro respuit (loco congelationis tabulae); errores memoriae nuntium proprium habent, in omnibus 6 linguis. Limes etiam ad resignandum valet.
- Versio v2.0.3 in pede.

### 11 October 2026 (v2.0.2)
- Index vivus "signa arcana congruunt / nondum congruunt" sub campo confirmationis (`role=status`) et admonitio Caps Lock in campis signi arcani, in omnibus 6 linguis; Ctrl/Cmd+Enter pro actione iam aderat. Sine retiali probatum cum CSP activo: 0 errores, axe 0.

### 11 October 2026 (v2.0.1)
- Truncus armatus modificatus/truncatus (base64 invalidum, sed notis praesentibus) nunc nuntium integritatis separatum ostendit ("laesus vel incompletus"), in omnibus 6 linguis, loco "truncus armatus validus non inventus"; modificatio quae base64 validum servat adhuc dat "signum arcanum erroneum vel continens adulteratum".
- CSP: `'unsafe-inline'` ex `script-src` remotum (hash SHA-256 pro uno scripto); 26 tractatores inline per delegationem eventuum substituti sunt; cum CSP activo probatum.
- Contentum in `<main>` involutum est (axe: 0 violationes); gradus praedefinitus "Altum" expresse documentatur (memoria ultimi gradus possibilem "Aequilibratum" in reaperiendo explicat).
- Versio v2.0.2 in pede.
