# VaultCrypt

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · **Esperanto** · [Latina](README.la.md)

**Versio:** 3.2.3 · **Laste ĝisdatigita:** 2026-11-22

**Stato:** eksperimenta · **Senrete:** plena

Interfacaj lingvoj: **Română, English, Français, Italiano, Español, Português (PT), Deutsch, Magyar**

**Rekte / demonstraĵo:** https://chiuta.github.io/VaultCrypt/

![VaultCrypt — ekranbildo](screenshot.en.png)

Ĉifrado/malĉifrado de dosieroj kaj teksto en la retumilo, en unu sola `index.html` (8 lingvoj), plus pasvortogeneratoro kaj kontrolsumoj.

## Kiel ĝi funkcias (laŭ la kodo)
- La ŝlosilo estas derivita el la pasvorto per PBKDF2-HMAC-SHA-256 (600 000 / 1 000 000 iteracioj; implicite "Alta" = 600 000; la lasta nivelo uzita dum sigelado estas loke memorata en `localStorage`, ŝlosilo `vaultcrypt.sec`), hazarda 16-bajta salo.
- Ĉifrado AES-256-GCM (Web Crypto) kun hazarda 12-bajta IV; la kapo de la ujo (39 bajtoj) estas aŭtentikigita kiel aldonaj datumoj.
- Formato `.vault` (magia kodo `VCRYPT`, versio 1/2, kaj 3 por la nedevigaj niveloj Argon2id) aŭ teksta "kirasita" (armored) bloko por mesaĝoj.
- Generitaj pasvortoj uzas `crypto.getRandomValues`. Kontrolsumoj: SHA-256/384/512 kaj SHA-1 (SHA-1 estas malforta; uzu ĝin nur por kontroli la integrecon de dosieroj, ne por sekureco).

## Kriptografiaj detaloj kaj dosierformato (legitaj el la kodo, 3.1.0)

> **Ne sendepende reviziita.** La suba skemo estas dokumentita precize kiel la nuna kodo realigas ĝin. Ĝi estas priskribo, ne sekureca garantio, kaj ĝi ne estis kontrolita de ekstera kriptografo.

> **Kodrevizio far AI, ne revizio.** Kriptografia kodrevizio estis farita de Claude (AI) laŭpete: vidu [`docs/REVIZUIRE-CRIPTO.md`](docs/REVIZUIRE-CRIPTO.md) (en la rumana, kun angla resumo ĉe la komenco) pri la minacmodelo, kio estis kontrolita, trovaĵoj laŭ graveco, kio ne povis esti kontrolita, kaj limoj. Ĝi **ne** estas sendependa revizio, ne anstataŭas tian kaj ne deklaras la aplikaĵon sekura. La versio 3.1.1 riparas tri malgrandajn mankojn trovitajn en tiu revizio sen ŝanĝi la dosierformaton.

**Ŝlosilderivo (KDF)**
- Implicita algoritmo: **PBKDF2** kun HMAC-SHA-256 (Web Crypto `deriveKey`); la ujoj v1/v2 restas senŝanĝaj. Ekde 3.1.0 ekzistas ankaŭ **nedevigita nivelo Argon2id** (vidu sube); scrypt ne estas uzata.
- Iteracioj: **600 000** ("Alta", implicite) aŭ **1 000 000** ("Paranoja"). La nombro estas konservita en la kapo de la ujo; dum malfermo estas akceptataj valoroj de 1 ĝis 10 000 000 (ĉio alia estas rifuzata, por ke falsita kapo ne frostigu la retumilon). Pli malnovaj ujoj povas havi pli malaltajn nombrojn (ekz. 310 000) kaj ankoraŭ malfermiĝas.
- Salo: 16 hazardaj bajtoj (`crypto.getRandomValues`), nova por ĉiu ujo.
- Pasfrazo: la UTF-8-bajtoj de la teksto precize kiel tajpita, **sen normaligo de Unikodo** (la sekurkopio `.fff.json`, aparta funkcio, normaligas al NFC). Minimume 4 signoj; sub 12 la aplikaĵo avertas kaj postulas eksplicitan "Sigeli ĉiuokaze".
- Derivita ŝlosilo: AES-256, neeksportebla.

**Ĉifrado**
- **AES-256-GCM** (Web Crypto), hazarda 12-bajta IV, 128-bita aŭtentiga etikedo (la implicito de Web Crypto; la kodo ne fiksas `tagLength`).
- Aldonaj aŭtentikigitaj datumoj (AAD): la tuta 39-bajta nekodita kapo, tiel ke ŝanĝo de la nombro de iteracioj, de la salo aŭ de la IV malsukcesigas la malĉifradon.
- Malĝusta pasfrazo kaj difektita aŭ malbonintence ŝanĝita dosiero donas la saman GCM-malsukceson; la aplikaĵo ne povas ilin distingi.

**Aranĝo de la ujo `.vault` (versio 2; la samaj bajtoj estas uzataj por la teksta "kirasita" bloko)**

| Bajtoj | Enhavo |
|---|---|
| 0-5 | magia kodo `VCRYPT` (`56 43 52 59 50 54`) |
| 6 | versio (`2`; ujoj de versio `1` ankoraŭ estas legataj) |
| 7-10 | PBKDF2-iteracioj, 32-bita sensigna, big-endian |
| 11-26 | salo, 16 bajtoj |
| 27-38 | IV, 12 bajtoj |
| 39+ | AES-GCM-ĉifroteksto sekvata de la 16-bajta etikedo |

Neĉifrita teksto antaŭ ĉifrado (v2): `file count` (uint16 BE), poste por ĉiu dosiero `name length` (uint16 BE), `name` (UTF-8), `data length` (uint32 BE), `data`. Limoj en la formato: 65 535 dosieroj, 65 535 bajtoj por nomo, malpli ol 4 GiB por dosiero; la aplikaĵo mem haltas ĉe proksimume 400 MB por operacio. Versio 1: unu sola dosiero, `name length` (uint16 BE) + `name` + datumoj. Por tekstmesaĝo la sola ero havas malplenan nomon.

**Teksta "kirasita" (armored) bloko**: `-----BEGIN VAULTCRYPT MESSAGE-----`, la ujo en Base64 disrompita je 64 signoj, `-----END VAULTCRYPT MESSAGE-----`.

**Kion la ujo ne kaŝas**: ĝian grandon (la longo de la ĉifroteksto malkaŝas la longon de la neĉifrita teksto; ne ekzistas plenigo), la nombron de iteracioj, kaj la fakton ke ĝi estas ujo de VaultCrypt (magiaj bajtoj). Dosiernomoj kaj la nombro de dosieroj troviĝas en la ĉifrita parto. Ne ekzistas densigo, ŝlosildosiero nek restaŭro.

**Restaŭraj partoj (Shamir, langeto "Shares")**: dividas nur la pasfrazon (aŭ alian mallongan sekreton, ĝis 1024 bajtoj), ne ŝanĝas la ujformaton. Shamir (k, n) super GF(2^8) kun la AES-polinomo 0x11B, freŝaj hazardaj koeficientoj el `crypto.getRandomValues`, n ĝis 16, x = 1..n. La sekreto estas plenigita ĝis oblo de 64 bajtoj kaj 4-bajta kontrola etikedo (SHA-256 de `"VCS1"` plus la plenigita parto) estas dividata kun ĝi. Teksto de parto: `VCS1:` + Base32-grupoj (ankaŭ kiel QR-kodo), kun CRC kiu detektas nur tajperarojn. La partoj **ne estas ĉifritaj**: ĉiu kiu posedas k el ili povas rekonstrui la sekreton.

**Ĉifrita sekurkopio de aplikaĵaj datumoj (`.fff.json`, fff-kit)**: PBKDF2-HMAC-SHA-256 kun 600 000 iteracioj (akceptataj dum importo: 100 000 ĝis 5 000 000), 16-bajta salo, AES-256-GCM kun 12-bajta IV, AAD `fff-bundle-enc|1|<app slug>`, pasfrazo normaligita al NFC, minimume 12 signoj. JSON-koverto: `format`, `schema`, `app`, `kdf`, `iter`, `salt`, `iv`, `ct` (Base64).

**Nedevigita Argon2id (3.1.0, nova `.vault` versio 3)**
- Elektata en "Sekureca nivelo": *Argon2id - 64 MiB, 3 trairoj* aŭ *256 MiB, 3 trairoj* (paralelismo 1). Argon2id postulas multe da memoro (memory-hard), do ĝi estas pli malrapida kaj bezonas RAM; ĝi funkcias en JavaScript (mezurite en nia provejo: proksimume 3 s por 64 MiB en Node kaj proksimume 10 s en senkapa Chromium; veraj telefonoj ne estis provitaj kaj povas esti pli malrapidaj, kaj 256 MiB povas malsukcesi sur aparatoj kun malmulta memoro).
- Ŝlosilo = Argon2id (RFC 9106, versio 0x13, sen sekreto/asociitaj datumoj) de la UTF-8-pasfrazo kaj la 16-bajta salo, 32-bajta eligo, rekte uzata kiel AES-256-GCM-ŝlosilo. La implicito restas PBKDF2.
- Kapo de **versio 3 = 44 bajtoj**: bajtoj 0-38 kiel en versio 2 krom bajto 6 = `3` kaj bajtoj 7-10 = nombro de trairoj *t*; bajtoj 39-42 = memoro en KiB (uint32 BE); bajto 43 = paralelismo *p*. AAD = la tuta 44-bajta kapo; ĉifroteksto + 16-bajta etikedo komenciĝas ĉe bajto 44. Dum malfermo la limoj estas devigataj antaŭ iu ajn derivo: *t* 1-20, *p* 1-16, memoro de 8p KiB ĝis 1 GiB (falsita kapo ne povas peti pli).
- Kongruo: ujoj v1/v2 (PBKDF2) ankoraŭ malfermiĝas kaj ankoraŭ estas produktataj de la PBKDF2-niveloj; **pli malnovaj kopioj de la aplikaĵo ne povas malfermi v3** (ili rifuzas la nekonatan version).
- Realigo: nia propra kompakta Argon2id + BLAKE2b en la sama dosiero (sen biblioteko). Kontrolita de `tests/argon2.test.mjs`: la oficialaj provvektoroj de RFC 9106 (Argon2d, Argon2i, Argon2id), BLAKE2b kompare kun la realigo de Node kaj la ekzemplo de RFC 7693, la referenca realigo argon2-cffi (Python, se instalita) por p = 1 kaj 2, sendepende konstruita v1/v2-ujo per `node:crypto` kiu ankoraŭ malfermiĝas, sendepende konstruita v3-ujo (ŝlosilo el argon2-cffi, AES-GCM el `node:crypto`) kiu malfermiĝas, kaj falsitaj/absurdaj kapoj kiuj estas rifuzataj. **Tio estas testrezulto, ne revizio**: la realigo ankoraŭ ne estas sendepende kontrolita kaj ne estis provita pri flankkanaloj (JavaScript ne ofertas garantion de konstanta tempo).

**Planita / ne farita**: sendependa sekureca revizio (bezonas eksteran fakulon). Argon2id estas realigita kiel opcio (3.1.0); ĝi ne estas la implicito.

## Avertoj
- **Ne sendepende reviziita.** Kodo verkita de unu sola aŭtoro, sen ekstera sekureca revizio; ne uzu ĝin kiel solan protekton de kritikaj datumoj.
- **Perdita pasvorto = perditaj datumoj.** Ne ekzistas restaŭro. Konservu sekurkopiojn kaj tenu la pasvorton en sekura loko.
- La pasvorto restas en la memoro de la retumilo dum la sesio; kompromitita aparato (malware, aldonaĵoj) nuligas la protekton.

## Datumoj kaj privateco
Neniu reta peto: la paĝo havas CSP kun `connect-src 'self'`, kaj `fetch`/`XMLHttpRequest`/`sendBeacon` estas blokitaj en la kodo (protokolo "Privacy audit" en la paĝo). Neniu telemezuro, neniuj eksteraj tiparoj aŭ skriptoj. Kontrolite en la propraj testoj de la projekto (ne sendependa revizio): 0 eksteraj petoj dum ŝargo. La solaj eksteraj ligiloj estas tiuj en la piedlinio kaj en la fenestro "Pri"; ili malfermiĝas nur per klako.

## Limigoj
Dosieroj estas legataj tute en memoron (plurfoje dum ĉifrado): praktika limo 400 MB por operacio (provite: 380 MB bone, ≈860 MB frostigas la langeton). Por pli grandaj dosieroj uzu labortablan ilon.

La CSP ne plu permesas `'unsafe-inline'` por skriptoj: la sola skripto de la paĝo estas rajtigita per SHA-256-haŝo en la meta-etikedo de la CSP (la haŝo devas esti rekalkulata post ĉiu ŝanĝo de la skripto), kaj enliniaj traktiloj estis anstataŭitaj per evento-delegado. Enliniaj stiloj restas permesitaj. Grandaj dosieroj estas prilaborataj tute en memoro.

## Licenco
MIT, laŭ la kapo de `index.html`; vidu `LICENSE`.

Interna kontrolo (ne sendependa revizio): 2026-10-10

## Historio / Ŝanĝprotokolo

### 3.1.1 — 2026-10-28
- Kriptografia kodrevizio far Claude (AI), laŭpete - **ne sendependa revizio**: raporto en `docs/REVIZUIRE-CRIPTO.md`. Riparoj (dosierformato senŝanĝa, dosieroj 3.0.1/3.1.0 ankoraŭ malfermiĝas): strikta kontrolo de la limoj de la malĉifrita enhavo; Ctrl+Enter ne plu startas interkovriĝantajn ŝlosilderivojn; konfirmita malforta pasfrazo ne plu restas en tutmonda variablo. Novaj testoj `tests/cripto.test.mjs`, `tests/cripto-ui.mjs`.

### 2.2.5 — 2026-10-22
- fff-kit 1.1.4: tuŝceloj kaj minimuma teksta grando; tuŝceloj/teksto riparitaj

### 2.2.4 — 2026-10-22
- fff-kit 1.1.2: PBKDF2 kun 600 000 iteracioj, protekto kontraŭ clickjacking.

### 2.2.3 — 2026-10-22
- Sekureco: pasfrazoj pli mallongaj ol 12 signoj ne plu estas akceptataj silente: la aplikaĵo montras averton (tradukitan en ĉiujn 8 lingvojn) kaj postulas eksplicitan konfirmon "Sigeli ĉiuokaze". La absoluta minimumo restas 4 signoj.

### 2.2.2 — 2026-10-22
- la alirebleca etikedo de la lingvoelektilo kaj la termino "aldonaj aŭtentikigitaj datumoj" (AAD) en la sekcio "Pri" nun estas tradukitaj en ĉiujn lingvojn.

### 2.2.1 — 2026-10-22
- Titolo, meta-etikedoj, sekureca averto en la piedlinio kaj aria-label nun sekvas la interfacan lingvon; la priskribo de la fff-kit-panelo estas lokalizita.

### 2.1.0 — 2026-10-14
- Sekurkopiado de datumoj kaj etikedado (fff-kit).

### 12 oktobro 2026 (v2.0.4)
- 2.0.4 — 2026-10-12: la versio kaj la dato de la lasta ĝisdatigo estas montrataj en la aplikaĵo

### 11 oktobro 2026 (v2.0.3)
- Grandaj dosieroj: vere provitaj (Chromium, senrete) — 120 MB kaj 380 MB estas sigelataj kaj malsigelataj identece (≈5 s ĉiu ĉe 310 000 iteracioj), sed ĉe ≈860 MB la langeto frostiĝas dum elŝuto. Tial, ekde 150 MB, dum la operacio aperas noto pri "grandaj datumoj", kaj super 400 MB la aplikaĵo rifuzas per klara mesaĝo (anstataŭ frostigi la langeton); memorerarojn havas propran mesaĝon, en ĉiuj 6 lingvoj. La limo validas ankaŭ por malsigelado.
- Versio v2.0.3 en la piedlinio.

### 11 oktobro 2026 (v2.0.2)
- Viva indikilo "pasvortoj kongruas / ankoraŭ ne kongruas" sub la konfirma kampo (`role=status`) kaj averto pri Caps Lock ĉe la pasvortaj kampoj, en ĉiuj 6 lingvoj; Ctrl/Cmd+Enter por la ago jam ekzistis. Provite senrete kun aktiva CSP: 0 eraroj, axe 0.

### 11 oktobro 2026 (v2.0.1)
- Modifita/detranĉita kirasita bloko (nevalida base64, sed kun la markiloj) nun montras apartan integrecan mesaĝon ("difektita aŭ nekompleta"), en ĉiuj 6 lingvoj, anstataŭ "valida kirasita bloko ne trovita"; modifo kiu konservas la validecon de base64 ankoraŭ donas "malĝusta pasvorto aŭ malbonintence ŝanĝita ujo".
- CSP: forigita `'unsafe-inline'` el `script-src` (SHA-256-haŝo por la sola skripto); la 26 enliniaj traktiloj estis anstataŭitaj per evento-delegado; provite kun aktiva CSP.
- La enhavo estas envolvita en `<main>` (axe: 0 malobservoj); la implicita nivelo "Alta" estas eksplicite dokumentita (la memorado de la lasta nivelo klarigas eblan "Ekvilibra" ĉe remalfermo).
- Versio v2.0.2 en la piedlinio.
