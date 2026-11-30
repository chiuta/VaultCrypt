# VaultCrypt

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · **Romani čhib** · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

**Versia:** 3.2.3 · **Angli aktualizarea:** 22 novembre 2026

**Stare:** eksperimentalo · **Offline:** kompleto

Limbi le interfaçosqe: **Română, English, Français, Italiano, Español, Português (PT), Deutsch, Magyar**

**Live / demo:** https://chiuta.github.io/VaultCrypt/

![VaultCrypt — screenshot](screenshot.en.png)

Šifrarea/dešifrarea le fișierenqi thaj le tekstosqi ando browseri, ande jekh `index.html` (8 limbi), thaj ek generatori le parolenqo thaj sume de kontrolo.

## Sar kerel buti (dži o kodo)
- O alavo si kherdo andar i parola le PBKDF2-HMAC-SHA-256 (600.000 / 1.000.000 iteracie; sar si pe sistemo, o nivelo "Baro" = 600.000; o palutno nivelo xasnisardo kana si phandlo ažukerel pe lokalo ando `localStorage`, alavo `vaultcrypt.sec`), kaj o salto si 16 bajturenqo thaj sar si.
- Šifrarea AES-256-GCM (Web Crypto) le jekhe IV 12 bajturenqo sar si; o kap le kontejnerosqo (39 bajturi) si autentifikuimé sar maj but datele.
- O formato `.vault` (magiko `VCRYPT`, versia 1/2, thaj 3 le nivelenqe Argon2id save si opcionale) vaj jekh tekstualo bloko "armored" le mesajenqe.
- Le parolen kerde xasnisaren `crypto.getRandomValues`. Sume de kontrolo: SHA-256/384/512 thaj SHA-1 (SHA-1 si slabo; xasnisar les numa te verifikuis i integriteta le fișierenqi, na vash i siguranca).

## Kriptografikane detalie thaj o formato le fișierosqo (genome andar o kodo, 3.1.0)

> **Na si auditime nezavisimo.** I schema tele si dokumentime sar si kerdi sigur andar o kodo akanutno. Si jekh opisanie, na jekh garancia vash i siguranca, thaj ni jekh avrutno kriptografo na dikhlas les.

> **Revizia le kodosqi katar jekh AI, na audit.** Jekh kriptografikani revizia le kodosqi sas kerdi katar Claude (AI) sar manglas: dikh [`docs/REVIZUIRE-CRIPTO.md`](docs/REVIZUIRE-CRIPTO.md) (ande romanes, le englezone rezumaténsa ando ankal) vash o model le trujalipnaskoro, so sas verifikuime, so arakhle pala o baripe le problemaqo, so našti sas te verifikuis, thaj o limiti. Na si jekh nezavisimo audit, na ladžarel les thaj na phenel kaj i aplikacia si sigurno. 3.1.1 tromalarel trin cine xasle so arakhle ande ada revizia bi te parudel o formato le fișierosqo.

**Kherdi le alavosqi (KDF)**
- Algoritmo sar si pe sistemo: **PBKDF2** le HMAC-SHA-256 (Web Crypto `deriveKey`); le kontejnerura v1/v2 nane paruvde. Dži katar 3.1.0 si vi jekh nivelo **opcionalo Argon2id** (dikh tele); scrypt na xasnisarel pe.
- Iteracie: **600.000** ("Baro", sar si pe sistemo) vaj **1.000.000** ("Paranoik"). O numero si garavdo ando kap le kontejnerosqo; kana putrel pe, le valorie katar 1 dži ka 10.000.000 si lime (so si avri si čhindo, te na zumavel jekh kap kerdo avrijal te zamrzinel o browseri). Maj purane kontejnerura šaj te del maj cine numere (sar 310.000) thaj dovar putren pe.
- Salto: 16 bajturi sar si (`crypto.getRandomValues`), nevo vash sako kontejneri.
- Parola: le bajturi UTF-8 le tekstosqe sar si pisime, **bi Unicode normalizarea** (i rezerva `.fff.json`, jekh avri funkcia, normalizinel ka NFC). Minimum 4 karaktere; tele katar 12, i aplikacia dikhavel jekh averšarea thaj mangel jekh konfirmarea lašo "Phandel dovar".
- O alavo kherdo: AES-256, bi te ankalel pe.

**Šifrarea**
- **AES-256-GCM** (Web Crypto), IV 12 bajturenqo sar si, tag de autentifikarea 128 bitenqo (sar si pe sistemo ando Web Crypto; o kodo na sikavel `tagLength`).
- Maj datele autentifikuime (AAD): sa o kap 39 bajturenqo bi šifrarea, vaj sa te paruvel pe o numero le iteacienqo, o salto vaj o IV, i dešifrarea našelpe.
- Jekh parola bišukar thaj jekh fișieri phagado vaj paruvdo del o bilačho GCM; i aplikacia našti ladžarel len jekh katar aver.

**Struktura le kontejnerosqi `.vault` (versia 2; le klode bajturi si xasnisarde vash o armored tekstualo bloko)**

| Bajturi | Zumavipe |
|---|---|
| 0-5 | magiko `VCRYPT` (`56 43 52 59 50 54`) |
| 6 | versia (`2`; le kontejnerura versia `1` dovar genen pe) |
| 7-10 | iteracie PBKDF2, unsigned 32-bit big-endian |
| 11-26 | salto, 16 bajturi |
| 27-38 | IV, 12 bajturi |
| 39+ | šifrime AES-GCM, pala les o tag 16 bajturenqo |

O tekstosko angle i šifrarea (v2): `file count` (uint16 BE), pala adaleste vash sako fișieri `name length` (uint16 BE), `name` (UTF-8), `data length` (uint32 BE), `data`. Limite ando formato: 65.535 fișierura, 65.535 bajturi vash o nav, maj tele katar 4 GiB vash o fișieri; i aplikacia korkori ačhel pe pašes 400 MB vash jekh operacia. Versia 1: jekh fișieri, `name length` (uint16 BE) + `name` + datele. Vash jekh tekstualo mesaj, o jekh intrare si le bilovesqo nav.

**Armored tekstualo bloko**: `-----BEGIN VAULTCRYPT MESSAGE-----`, o kontejneri ando Base64 phandlo la 64 karakterenqe, `-----END VAULTCRYPT MESSAGE-----`.

**So o kontejneri na garavel**: lesqo baripe (o lungipe le šifrimesqo sikavel o lungipe le tekstosqo; nane padding), o numero le iteacienqo thaj o fakto kaj si jekh kontejneri VaultCrypt (le magike bajturi). Le nava le fișierenqe thaj o numero le fișierenqo si andre ando šifrimo kotor. Nane kompresia, nane fișieri alavosqo thaj nane recuperarea.

**Kotora vash recuperarea (Shamir, tab "Shares")**: ushtardon numa i parola (vaj jekh avro cino garavdo, dži ka 1024 bajturi), na paruven o formato le kontejnerosqo. Shamir (k, n) pe GF(2^8) le polinomosa AES 0x11B, koeficiente rendom nevi katar `crypto.getRandomValues`, n dži ka 16, x = 1..n. O garavdo si pherdo dži ka jekh multiplu katar 64 bajturi thaj jekh tag de kontrolo 4 bajturenqo (SHA-256 katar `"VCS1"` plus o pherdo kotor) si ushtardo lesa. Teksto le kotorosqo: `VCS1:` + grupe Base32 (vi sar QR kodo), le jekhe CRC save arakhel numa greshe de pisimo. Le kotora **na si šifrime**: sako kon si les k katar lende šaj te kerel pale o garavdo.

**Šifrime rezerva le datenqi le aplikaciaqi (`.fff.json`, fff-kit)**: PBKDF2-HMAC-SHA-256 le 600.000 iteaciensa (ando import si lime: 100.000 dži ka 5.000.000), salto 16 bajturenqo, AES-256-GCM le IV 12 bajturenqo, AAD `fff-bundle-enc|1|<app slug>`, parola normalizime ka NFC, minimum 12 karaktere. Plic JSON: `format`, `schema`, `app`, `kdf`, `iter`, `salt`, `iv`, `ct` (Base64).

**Opcionalo Argon2id (3.1.0, nevi versia 3 la `.vault`)**
- Alosardo ando "Nivelo siguranca": *Argon2id - 64 MiB, 3 pasaje* vaj *256 MiB, 3 pasaje* (paralelizmo 1). Argon2id si memory-hard, vašoda si maj ladžo thaj kamel RAM; kerel buti ando JavaScript (mesurime ando amaro sandbox: pašes 3 s vash 64 MiB ando Node thaj pašes 10 s ando headless Chromium; le realone telefonura na sas testime thaj šaj te aven maj ladže, thaj 256 MiB šaj te našel pe pe aparatura le cine memoriaqe).
- O alavo = Argon2id (RFC 9106, versia 0x13, bi secret/asociime datele) le parolako UTF-8 thaj le salto 16 bajturenqo, ikalipe 32 bajturi, xasnisardo direkto sar o alavo AES-256-GCM. Sar si pe sistemo ačhel PBKDF2.
- Kapo le **versia 3 = 44 bajturi**: bajturi 0-38 sar ande versia 2 avri katar bajtos 6 = `3` thaj bajturi 7-10 = o numero le pasajenqo *t*; bajturi 39-42 = memoria ande KiB (uint32 BE); bajtos 43 = paralelizmo *p*. AAD = sa o kap 44 bajturenqo; o šifrimo + tag 16 bajturenqo phabaren katar o bajtos 44. Kana putrel pe, le limite si kontrolime angle sako kherdi le alavosqi: *t* 1-20, *p* 1-16, memoria katar 8p KiB dži ka 1 GiB (jekh kap kerdo avrijal našti mangel maj but).
- Kompatibilitate: le kontejnerura v1/v2 (PBKDF2) dovar putren pe thaj dovar si kerde katar le nivelura PBKDF2; **le maj purane kopie le aplikaciaqe našti putren v3** (na lenpe le nijanime versia).
- Implementarea: amaro korkoro kompakto Argon2id + BLAKE2b ando kodo jekh fișieri (bi bibliotek). Verifikuime katar `tests/argon2.test.mjs`: le oficiale testo-vektore RFC 9106 (Argon2d, Argon2i, Argon2id), BLAKE2b kontra i implementarea le Node thaj o eksemplo RFC 7693, i referința implementarea argon2-cffi (Python, te si instalime) vash p = 1 thaj 2, jekh kontejneri v1/v2 kerdo nezavisimo le `node:crypto` dovar putrel pe, jekh kontejneri v3 kerdo nezavisimo (alavo katar argon2-cffi, AES-GCM katar `node:crypto`) putrel pe, thaj kap paruvde/absurde si refuzime. **Ada si jekh rezultato le testosqo, na audit**: i implementarea ačhel bi te dikhel la jekh nezavisimo manuš thaj na sas testime vash side channels (JavaScript na del garancia de konstanto vaxt).

**Planuime / na kerdo**: jekh nezavisimo audit de siguranca (kamel jekh avrutno ekspertos). Argon2id si implementime sar opcia (3.1.0); na si sar si pe sistemo.

## Averšarea
- **Na si auditime nezavisimo.** Kodo ramome katar jekh autoro, bi avrutno audit de siguranca; ma xasnisar les sar korkoro arakhipe vash o kritiko datele.
- **Xasli parola = xasle datele.** Nane recuperarea. Ker kopie de rezerva thaj garav i parola ande jekh sigurno than.
- I parola ačhel ando memoria le browserosqi dži kana ačhel i sesiune; jekh aparatura kompromitime (malware, extensii) xarel o arakhipe.

## Datele thaj privatiteta
Nane rhetea mrežake pučhipa: i pagina si la CSP le `connect-src 'self'`, thaj `fetch`/`XMLHttpRequest`/`sendBeacon` si blokime ando kodo (log "Privacy audit" ando pagina). Nane telemetria, nane avrutne fontura vaj skripturi. Verifikuime ando testo le projektosqe korkoro (na nezavisimo audit): 0 avrutne pučhipa kana lel pe. Le korkoro avrutne linkuri si kodola andar o footer thaj andar o prozoro "Vash" (putren pe numa pe klik).

## Limite
Le fișierura genen pe sa ando memoria (but droma kana si šifrime): praktiko limit 400 MB vash jekh operacia (testime: 380 MB OK, ≈860 MB zamrzinel o tab). Vash maj baré fișierura, xasnisar jekh desktop instrumento.

I CSP na mekel maj `'unsafe-inline'` vash skripturi: o korkoro skript le paginaqo si autorizime katar jekh hash SHA-256 ando meta tag CSP (o hash trebul te kerel pe pale palo sako paruvipe le skriptosqo), thaj le inline handlerura si ruslade le event delegation. Le inline stilurja ačhen mekle. Le baré fișierura si procesime sa ando memoria.

## Licenca
MIT, pala o kap le `index.html`; dikh `LICENSE`.

Internalo kontrolo (na nezavisimo audit): 2026-10-10

## Istoria / Changelog

### 3.1.1 — 2026-10-28
- Kriptografikani revizia le kodosqi katar Claude (AI), sar manglas - **na nezavisimo audit**: raporto ando `docs/REVIZUIRE-CRIPTO.md`. Tromalarde (formato le fișierosqo na paruvdo, le fișierura 3.0.1/3.1.0 dovar putren pe): strikto kontrolo le limitenqo le dešifrime payloadosqo; Ctrl+Enter na startinel maj kherdi le alavenqi save lel pe jekh pe aver; jekh konfirmime slabo parola na ačhel maj ande jekh globalo variabila. Nevo testo `tests/cripto.test.mjs`, `tests/cripto-ui.mjs`.

### 2.2.5 — 2026-10-22
- fff-kit 1.1.4: touch targets thaj minimum baripe le tekstosqo; touch targets/teksto tromalarde

### 2.2.4 — 2026-10-22
- fff-kit 1.1.2: PBKDF2 600.000 iteracie, arakhipe anti-clickjacking.

### 2.2.3 — 2026-10-22
- Siguranca: le paroli maj cine katar 12 karaktere na si maj lime ladžaipnaske: i aplikacia dikhavel jekh averšarea (rodime ande sa le 8 limbi) thaj mangel jekh konfirmarea lašo "Phandel dovar". O absoluto minimum ačhel 4 karaktere.

### 2.2.2 — 2026-10-22
- i etiketa de dostupnipe le limbaqe selektorosqi thaj o termino "maj datele autentifikuime" (AAD) ande sekcia "Vash" si akana rodime ande sa le limbi.

### 2.2.1 — 2026-10-22
- O titlo, meta tag-urja, averšarea de siguranca ando footer thaj aria-labels phiren akana pala i limba le interfaçosqi; opisanie le panelosqo fff-kit si lokalizime.

### 2.1.0 — 2026-10-14
- Rezerva le datenqi thaj etiketarea (fff-kit).

### 12 oktombre 2026 (v2.0.4)
- 2.0.4 — 2026-10-12: i versia thaj i data le palutne aktualizarea si sikade ando aplikacia

### 11 oktombre 2026 (v2.0.3)
- Baré fișierura: sigur testime (Chromium, offline) — 120 MB thaj 380 MB si šifrime thaj dešifrime jekh sar (≈5 s sako 310.000 iteaciensa), numa pe ≈860 MB o tab zamrzinel kana tel o fișieri. Vašoda, katar 150 MB, ažukerel jekh nota "baré date" ande i operacia, thaj pe 400 MB i aplikacia refuzinel jekhe klare mesajesa (ande than te zamrzinel o tab); le greshe memoriaqe si le korkoro mesaj, ande sa le 6 limbi. O limiti si vi vash i dešifrarea.
- Versia v2.0.3 ando footer.

### 11 oktombre 2026 (v2.0.2)
- Indikatori live "le paroli si jekh / na si ankaj jekh" tele le than le konfirmarea (`role=status`) thaj averšarea Caps Lock pe le paroli, ande sa le 6 limbi; Ctrl/Cmd+Enter vash i aktia sas dovar. Testime offline le CSP aktivo: 0 greshe, axe 0.

### 11 oktombre 2026 (v2.0.1)
- Jekh armored bloko paruvdo/čhindo (base64 nelašo, numa le markeruri andre) sikavel akana jekh mesaj separato de integriteta ("phagado vaj na kompleto"), ande sa le 6 limbi, ande than "na arakhlo valido armored bloko"; jekh paruvipe save mekel o base64 valido del dovar "bilačhi parola vaj kontejneri paruvdo".
- CSP: ankaldo `'unsafe-inline'` andar `script-src` (hash SHA-256 vash o korkoro skript); le 26 inline handlerura si ruslade le event delegation; testime le CSP aktivo.
- O zumavipe si ando `<main>` (axe: 0 violacie); o nivelo "Baro" sar si pe sistemo si dokumentime klaro (i ažukerdi palutni nivelo sikavel jekh šaj "Balansat" kana putrel pe pale).
- Versia v2.0.2 ando footer.
