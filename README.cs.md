# VaultCrypt

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · **Čeština** · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

**Verze:** 3.2.3 · **Naposledy aktualizováno:** 2026-11-22

**Stav:** experimentální · **Offline:** úplně

Jazyky rozhraní: **Română, English, Français, Italiano, Español, Português (PT), Deutsch, Magyar**

**Živá ukázka / demo:** https://chiuta.github.io/VaultCrypt/

![VaultCrypt — snímek obrazovky](screenshot.en.png)

Šifrování a dešifrování souborů a textu přímo v prohlížeči, v jediném souboru `index.html` (8 jazyků), plus generátor hesel a kontrolní součty.

## Jak to funguje (podle kódu)
- Klíč se z hesla odvozuje pomocí PBKDF2-HMAC-SHA-256 (600 000 / 1 000 000 iterací; výchozí úroveň „Vysoká“ = 600 000; poslední úroveň použitá při zapečetění se lokálně pamatuje v `localStorage`, klíč `vaultcrypt.sec`), náhodná 16bajtová sůl.
- Šifrování AES-256-GCM (Web Crypto) s náhodným 12bajtovým IV; hlavička kontejneru (39 bajtů) je autentizována jako dodatečná data.
- Formát `.vault` (magické bajty `VCRYPT`, verze 1/2 a 3 pro volitelné úrovně Argon2id) nebo textový „obalený“ blok pro zprávy.
- Generovaná hesla používají `crypto.getRandomValues`. Kontrolní součty: SHA-256/384/512 a SHA-1 (SHA-1 je slabý; používejte ho pouze k ověření integrity souboru, ne k zabezpečení).

## Kryptografické podrobnosti a formát souboru (přečteno z kódu, 3.1.0)

> **Není nezávisle auditováno.** Níže uvedené schéma je zdokumentováno přesně tak, jak ho implementuje aktuální kód. Je to popis, nikoli záruka bezpečnosti, a nezkontroloval ho externí kryptograf.

> **Kontrola kódu umělou inteligencí, nikoli audit.** Kryptografickou kontrolu kódu na požádání provedl Claude (AI): viz [`docs/REVIZUIRE-CRIPTO.md`](docs/REVIZUIRE-CRIPTO.md) (rumunsky, s anglickým shrnutím na začátku) – model hrozeb, co bylo zkontrolováno, zjištění podle závažnosti, co nebylo možné ověřit a omezení. **Není** to nezávislý audit, nenahrazuje ho a neprohlašuje aplikaci za bezpečnou. Verze 3.1.1 opravuje tři drobné vady zjištěné při této kontrole, aniž by se změnil formát souboru.

**Odvození klíče (KDF)**
- Výchozí algoritmus: **PBKDF2** s HMAC-SHA-256 (Web Crypto `deriveKey`); kontejnery v1/v2 jsou nezměněné. Od verze 3.1.0 existuje také **volitelná úroveň Argon2id** (viz níže); scrypt se nepoužívá.
- Iterace: **600 000** („Vysoká“, výchozí) nebo **1 000 000** („Paranoidní“). Počet je uložen v hlavičce kontejneru; při otevírání se přijímají hodnoty od 1 do 10 000 000 (cokoli jiného se odmítne, aby upravená hlavička nezablokovala prohlížeč). Starší kontejnery mohou mít nižší počet (např. 310 000) a stále se otevřou.
- Sůl: 16 náhodných bajtů (`crypto.getRandomValues`), nová pro každý kontejner.
- Přístupová fráze: bajty UTF-8 textu přesně tak, jak byl zadán, **bez normalizace Unicode** (záloha `.fff.json`, samostatná funkce, normalizuje do NFC). Minimum 4 znaky; pod 12 aplikace upozorní a vyžádá si výslovné „Přesto zapečetit“.
- Odvozený klíč: AES-256, neexportovatelný.

**Šifrování**
- **AES-256-GCM** (Web Crypto), náhodné 12bajtové IV, 128bitový autentizační tag (výchozí hodnota Web Crypto; kód nenastavuje `tagLength`).
- Dodatečná autentizovaná data (AAD): celá 39bajtová hlavička v otevřeném tvaru, takže změna počtu iterací, soli nebo IV způsobí selhání dešifrování.
- Nesprávná přístupová fráze a poškozený nebo zmanipulovaný soubor dávají stejnou chybu GCM; aplikace je nedokáže rozlišit.

**Rozložení kontejneru `.vault` (verze 2; stejné bajty se používají pro textový obalený blok)**

| Bajty | Obsah |
|---|---|
| 0-5 | magické bajty `VCRYPT` (`56 43 52 59 50 54`) |
| 6 | verze (`2`; kontejnery verze `1` se stále čtou) |
| 7-10 | iterace PBKDF2, 32bitové číslo bez znaménka, big-endian |
| 11-26 | sůl, 16 bajtů |
| 27-38 | IV, 12 bajtů |
| 39+ | šifrový text AES-GCM následovaný 16bajtovým tagem |

Otevřený text před šifrováním (v2): `počet souborů` (uint16 BE), poté pro každý soubor `délka názvu` (uint16 BE), `název` (UTF-8), `délka dat` (uint32 BE), `data`. Limity formátu: 65 535 souborů, 65 535 bajtů na název, méně než 4 GiB na soubor; samotná aplikace se zastaví přibližně na 400 MB na operaci. Verze 1: jediný soubor, `délka názvu` (uint16 BE) + `název` + data. U textové zprávy má jediná položka prázdný název.

**Obalený textový blok**: `-----BEGIN VAULTCRYPT MESSAGE-----`, kontejner v Base64 zalomený na 64 znaků, `-----END VAULTCRYPT MESSAGE-----`.

**Co kontejner neskrývá**: svou velikost (délka šifrového textu prozrazuje délku otevřeného textu; nepoužívá se žádné doplňování), počet iterací a skutečnost, že jde o kontejner VaultCrypt (magické bajty). Názvy souborů a počet souborů jsou uvnitř šifrované části. Neexistuje komprese, klíčový soubor ani obnova.

**Podíly pro obnovu (Shamir, karta „Shares“)**: rozdělují pouze přístupovou frázi (nebo jiné krátké tajemství, do 1024 bajtů), formát kontejneru nemění. Shamir (k, n) nad GF(2^8) s polynomem AES 0x11B, nové náhodné koeficienty z `crypto.getRandomValues`, n až 16, x = 1..n. Tajemství se doplní na násobek 64 bajtů a spolu s ním se sdílí 4bajtový kontrolní tag (SHA-256 z `"VCS1"` plus doplněná část). Text podílu: `VCS1:` + skupiny Base32 (i jako QR kód), s CRC, které odhalí pouze překlepy. Podíly **nejsou šifrovány**: kdokoli, kdo má k z nich, může tajemství znovu sestavit.

**Šifrovaná záloha dat aplikace (`.fff.json`, fff-kit)**: PBKDF2-HMAC-SHA-256 se 600 000 iteracemi (při importu se přijímá 100 000 až 5 000 000), 16bajtová sůl, AES-256-GCM s 12bajtovým IV, AAD `fff-bundle-enc|1|<app slug>`, přístupová fráze normalizovaná do NFC, minimum 12 znaků. Obálka JSON: `format`, `schema`, `app`, `kdf`, `iter`, `salt`, `iv`, `ct` (Base64).

**Volitelný Argon2id (3.1.0, nová verze 3 formátu `.vault`)**
- Volí se v „Úroveň zabezpečení“: *Argon2id - 64 MiB, 3 průchody* nebo *256 MiB, 3 průchody* (paralelismus 1). Argon2id je paměťově náročný, proto je pomalejší a vyžaduje RAM; běží v JavaScriptu (naměřeno v našem izolovaném prostředí: přibližně 3 s pro 64 MiB v Node a přibližně 10 s v bezhlavém Chromiu; skutečné telefony nebyly testovány a mohou být pomalejší a 256 MiB může na zařízeních s malou pamětí selhat).
- Klíč = Argon2id (RFC 9106, verze 0x13, bez tajemství/přidružených dat) z přístupové fráze v UTF-8 a 16bajtové soli, 32bajtový výstup, použitý přímo jako klíč AES-256-GCM. Výchozí zůstává PBKDF2.
- Hlavička **verze 3 = 44 bajtů**: bajty 0-38 jako ve verzi 2, kromě bajtu 6 = `3` a bajtů 7-10 = počet průchodů *t*; bajty 39-42 = paměť v KiB (uint32 BE); bajt 43 = paralelismus *p*. AAD = celá 44bajtová hlavička; šifrový text + 16bajtový tag začínají na bajtu 44. Při otevírání se limity vynucují před jakýmkoli odvozováním: *t* 1-20, *p* 1-16, paměť 8p KiB až 1 GiB (upravená hlavička nemůže požadovat víc).
- Kompatibilita: kontejnery v1/v2 (PBKDF2) se stále otevírají a stále je vytvářejí úrovně PBKDF2; **starší kopie aplikace nedokážou otevřít v3** (neznámou verzi odmítnou).
- Implementace: vlastní kompaktní Argon2id + BLAKE2b ve stejném souboru (bez knihovny). Ověřeno testem `tests/argon2.test.mjs`: oficiální testovací vektory RFC 9106 (Argon2d, Argon2i, Argon2id), BLAKE2b vůči implementaci v Node a příkladu z RFC 7693, referenční implementace argon2-cffi (Python, je-li nainstalována) pro p = 1 a 2, nezávisle sestavený kontejner v1/v2 pomocí `node:crypto` se stále otevře, nezávisle sestavený kontejner v3 (klíč z argon2-cffi, AES-GCM z `node:crypto`) se otevře a upravené/absurdní hlavičky se odmítnou. **Jde o výsledek testu, nikoli o audit**: implementaci stále nezkontroloval nezávislý odborník a netestovala se na postranní kanály (JavaScript nezaručuje konstantní čas).

**Plánováno / neprovedeno**: nezávislý bezpečnostní audit (vyžaduje externího odborníka). Argon2id je implementován jako volba (3.1.0); není výchozí.

## Upozornění
- **Není nezávisle auditováno.** Kód napsal jediný autor, bez externího bezpečnostního auditu; nepoužívejte ho jako jedinou ochranu kritických dat.
- **Ztracené heslo = ztracená data.** Neexistuje obnova. Uchovávejte zálohy a heslo mějte na bezpečném místě.
- Heslo zůstává v paměti prohlížeče po dobu relace; napadené zařízení (malware, rozšíření) ochranu zruší.

## Data a soukromí
Žádné síťové požadavky: stránka má CSP s `connect-src 'self'` a `fetch`/`XMLHttpRequest`/`sendBeacon` jsou v kódu zablokovány (protokol „Privacy audit“ na stránce). Žádná telemetrie, žádná externí písma ani skripty. Ověřeno vlastními testy projektu (nikoli nezávislý audit): 0 externích požadavků při načtení. Jediné externí odkazy jsou v patičce a v okně „O aplikaci“ (otevřou se až po kliknutí).

## Omezení
Soubory se čtou celé do paměti (při šifrování několikrát): praktický limit je 400 MB na operaci (testováno: 380 MB v pořádku, ≈860 MB zamrzne kartu). Pro větší soubory použijte desktopový nástroj.

CSP již nepovoluje `'unsafe-inline'` pro skripty: jediný skript stránky je autorizován hashem SHA-256 v meta značce CSP (hash se musí po každé změně skriptu přepočítat) a inline obslužné rutiny byly nahrazeny delegováním událostí. Inline styly zůstávají povoleny. Velké soubory se zpracovávají celé v paměti.

## Licence
MIT, podle hlavičky `index.html`; viz `LICENSE`.

Interní kontrola (nikoli nezávislý audit): 2026-10-10

## Historie / Seznam změn

### 3.1.1 — 2026-10-28
- Kryptografická kontrola kódu od Claude (AI), na požádání - **nikoli nezávislý audit**: zpráva v `docs/REVIZUIRE-CRIPTO.md`. Opravy (formát souboru nezměněn, soubory z 3.0.1/3.1.0 se stále otevírají): přísná kontrola hranic dešifrovaných dat; Ctrl+Enter již nespouští překrývající se odvozování klíče; potvrzená slabá přístupová fráze se již neuchovává v globální proměnné. Nové testy `tests/cripto.test.mjs`, `tests/cripto-ui.mjs`.

### 2.2.5 — 2026-10-22
- fff-kit 1.1.4: dotykové plochy a minimální velikost textu; opraveny dotykové plochy/text

### 2.2.4 — 2026-10-22
- fff-kit 1.1.2: PBKDF2 se 600 000 iteracemi, ochrana proti clickjackingu.

### 2.2.3 — 2026-10-22
- Bezpečnost: přístupové fráze kratší než 12 znaků se již nepřijímají mlčky: aplikace zobrazí upozornění (přeložené do všech 8 jazyků) a vyžaduje výslovné potvrzení „Přesto zapečetit“. Absolutní minimum zůstává 4 znaky.

### 2.2.2 — 2026-10-22
- Popisek přístupnosti výběru jazyka a pojem „dodatečná autentizovaná data“ (AAD) v sekci O aplikaci jsou nyní přeloženy do všech jazyků.

### 2.2.1 — 2026-10-22
- Název, meta značky, bezpečnostní upozornění v patičce a aria-labels se nyní řídí jazykem rozhraní; popis panelu fff-kit je lokalizován.

### 2.1.0 — 2026-10-14
- Záloha dat a označování (fff-kit).

### 12. října 2026 (v2.0.4)
- 2.0.4 — 2026-10-12: v aplikaci se zobrazuje verze a datum poslední aktualizace

### 11. října 2026 (v2.0.3)
- Velké soubory: skutečně otestováno (Chromium, offline) — 120 MB a 380 MB se zapečetí a odpečetí identicky (≈5 s každý při 310 000 iteracích), ale při ≈860 MB karta při stahování zamrzne. Proto se od 150 MB během operace zobrazí poznámka „velká data“ a nad 400 MB aplikace odmítne s jasnou zprávou (místo zamrznutí karty); chyby paměti mají vlastní zprávu, ve všech 6 jazycích. Limit platí i pro odpečetění.
- Verze v2.0.3 v patičce.

### 11. října 2026 (v2.0.2)
- Živý indikátor „hesla se shodují / ještě se neshodují“ pod potvrzovacím polem (`role=status`) a upozornění na Caps Lock v polích hesel, ve všech 6 jazycích; Ctrl/Cmd+Enter pro akci již existovalo. Testováno offline s aktivním CSP: 0 chyb, axe 0.

### 11. října 2026 (v2.0.1)
- Upravený/zkrácený obalený blok (neplatný base64, ale s přítomnými značkami) nyní zobrazí samostatnou zprávu o integritě („poškozený nebo neúplný“), ve všech 6 jazycích, místo „platný obalený blok nenalezen“; úprava, která zachová platný base64, stále dává „nesprávné heslo nebo zmanipulovaný kontejner“.
- CSP: z `script-src` odstraněno `'unsafe-inline'` (hash SHA-256 pro jediný skript); 26 inline obslužných rutin nahrazeno delegováním událostí; testováno s aktivním CSP.
- Obsah je obalen v `<main>` (axe: 0 porušení); výchozí úroveň „Vysoká“ je výslovně zdokumentována (zapamatování poslední úrovně vysvětluje možnou „Vyváženou“ po opětovném otevření).
- Verze v2.0.2 v patičce.
