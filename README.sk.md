# VaultCrypt

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · **Slovenčina** · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

**Verzia:** 3.2.3 · **Naposledy aktualizované:** 2026-11-22

**Stav:** experimentálny · **Offline:** úplne

Jazyky rozhrania: **Română, English, Français, Italiano, Español, Português (PT), Deutsch, Magyar**

**Živá ukážka / demo:** https://chiuta.github.io/VaultCrypt/

![VaultCrypt — snímka obrazovky](screenshot.en.png)

Šifrovanie a dešifrovanie súborov a textu priamo v prehliadači, v jedinom súbore `index.html` (8 jazykov), plus generátor hesiel a kontrolné súčty.

## Ako to funguje (podľa kódu)
- Kľúč sa z hesla odvodzuje pomocou PBKDF2-HMAC-SHA-256 (600 000 / 1 000 000 iterácií; predvolená úroveň „Vysoká“ = 600 000; posledná úroveň použitá pri zapečatení sa lokálne pamätá v `localStorage`, kľúč `vaultcrypt.sec`), náhodná 16-bajtová soľ.
- Šifrovanie AES-256-GCM (Web Crypto) s náhodným 12-bajtovým IV; hlavička kontajnera (39 bajtov) je autentizovaná ako dodatočné údaje.
- Formát `.vault` (magické bajty `VCRYPT`, verzia 1/2 a 3 pre voliteľné úrovne Argon2id) alebo textový „obalený“ blok pre správy.
- Generované heslá používajú `crypto.getRandomValues`. Kontrolné súčty: SHA-256/384/512 a SHA-1 (SHA-1 je slabý; používajte ho iba na overenie integrity súboru, nie na bezpečnosť).

## Kryptografické podrobnosti a formát súboru (prečítané z kódu, 3.1.0)

> **Nie je nezávisle auditované.** Nižšie uvedená schéma je zdokumentovaná presne tak, ako ju implementuje aktuálny kód. Je to opis, nie záruka bezpečnosti, a nepreskúmal ho externý kryptograf.

> **Kontrola kódu umelou inteligenciou, nie audit.** Kryptografickú kontrolu kódu na požiadanie vykonal Claude (AI): pozri [`docs/REVIZUIRE-CRIPTO.md`](docs/REVIZUIRE-CRIPTO.md) (po rumunsky, s anglickým zhrnutím na začiatku) – model hrozieb, čo sa kontrolovalo, zistenia podľa závažnosti, čo sa nedalo overiť a obmedzenia. **Nie je** to nezávislý audit, nenahrádza ho a nehlási aplikáciu za bezpečnú. Verzia 3.1.1 opravuje tri drobné chyby zistené pri tejto kontrole bez zmeny formátu súboru.

**Odvodenie kľúča (KDF)**
- Predvolený algoritmus: **PBKDF2** s HMAC-SHA-256 (Web Crypto `deriveKey`); kontajnery v1/v2 sú nezmenené. Od verzie 3.1.0 existuje aj **voliteľná úroveň Argon2id** (pozri nižšie); scrypt sa nepoužíva.
- Iterácie: **600 000** („Vysoká“, predvolená) alebo **1 000 000** („Paranoidná“). Počet je uložený v hlavičke kontajnera; pri otváraní sa akceptujú hodnoty od 1 do 10 000 000 (všetko ostatné sa odmietne, aby upravená hlavička nezablokovala prehliadač). Staršie kontajnery môžu mať nižší počet (napr. 310 000) a stále sa otvoria.
- Soľ: 16 náhodných bajtov (`crypto.getRandomValues`), nová pre každý kontajner.
- Prístupová fráza: bajty UTF-8 textu presne tak, ako bol zadaný, **bez normalizácie Unicode** (záloha `.fff.json`, samostatná funkcia, normalizuje do NFC). Minimum 4 znaky; pod 12 znakov aplikácia upozorní a vyžiada si výslovné „Napriek tomu zapečatiť“.
- Odvodený kľúč: AES-256, neexportovateľný.

**Šifrovanie**
- **AES-256-GCM** (Web Crypto), náhodné 12-bajtové IV, 128-bitový autentizačný tag (predvolená hodnota Web Crypto; kód nenastavuje `tagLength`).
- Dodatočné autentizované údaje (AAD): celá 39-bajtová hlavička v otvorenom tvare, takže zmena počtu iterácií, soli alebo IV spôsobí zlyhanie dešifrovania.
- Nesprávna prístupová fráza a poškodený alebo zmanipulovaný súbor dávajú rovnakú chybu GCM; aplikácia ich nedokáže rozlíšiť.

**Štruktúra kontajnera `.vault` (verzia 2; rovnaké bajty sa používajú pre textový obalený blok)**

| Bajty | Obsah |
|---|---|
| 0-5 | magické bajty `VCRYPT` (`56 43 52 59 50 54`) |
| 6 | verzia (`2`; kontajnery verzie `1` sa stále čítajú) |
| 7-10 | iterácie PBKDF2, 32-bitové číslo bez znamienka, big-endian |
| 11-26 | soľ, 16 bajtov |
| 27-38 | IV, 12 bajtov |
| 39+ | šifrovaný text AES-GCM nasledovaný 16-bajtovým tagom |

Otvorený text pred šifrovaním (v2): `počet súborov` (uint16 BE), potom pre každý súbor `dĺžka názvu` (uint16 BE), `názov` (UTF-8), `dĺžka údajov` (uint32 BE), `údaje`. Limity formátu: 65 535 súborov, 65 535 bajtov na názov, menej ako 4 GiB na súbor; samotná aplikácia sa zastaví pri približne 400 MB na operáciu. Verzia 1: jediný súbor, `dĺžka názvu` (uint16 BE) + `názov` + údaje. Pri textovej správe má jediná položka prázdny názov.

**Obalený textový blok**: `-----BEGIN VAULTCRYPT MESSAGE-----`, kontajner v Base64 zalomený na 64 znakov, `-----END VAULTCRYPT MESSAGE-----`.

**Čo kontajner neskrýva**: svoju veľkosť (dĺžka šifrovaného textu prezrádza dĺžku otvoreného textu; nepoužíva sa žiadne dopĺňanie), počet iterácií a skutočnosť, že ide o kontajner VaultCrypt (magické bajty). Názvy súborov a počet súborov sú vo vnútri šifrovanej časti. Neexistuje kompresia, kľúčový súbor ani obnovenie.

**Podiely na obnovenie (Shamir, karta „Shares“)**: rozdeľujú iba prístupovú frázu (alebo iné krátke tajomstvo, do 1024 bajtov), formát kontajnera nemenia. Shamir (k, n) nad GF(2^8) s polynómom AES 0x11B, nové náhodné koeficienty z `crypto.getRandomValues`, n až 16, x = 1..n. Tajomstvo sa doplní na násobok 64 bajtov a spolu s ním sa zdieľa 4-bajtový kontrolný tag (SHA-256 z `"VCS1"` plus doplnená časť). Text podielu: `VCS1:` + skupiny Base32 (aj ako QR kód), s CRC, ktoré odhalí iba preklepy. Podiely **nie sú šifrované**: ktokoľvek, kto má k z nich, môže tajomstvo zrekonštruovať.

**Šifrovaná záloha údajov aplikácie (`.fff.json`, fff-kit)**: PBKDF2-HMAC-SHA-256 so 600 000 iteráciami (pri importe sa akceptuje 100 000 až 5 000 000), 16-bajtová soľ, AES-256-GCM s 12-bajtovým IV, AAD `fff-bundle-enc|1|<app slug>`, prístupová fráza normalizovaná do NFC, minimum 12 znakov. Obálka JSON: `format`, `schema`, `app`, `kdf`, `iter`, `salt`, `iv`, `ct` (Base64).

**Voliteľný Argon2id (3.1.0, nová verzia 3 formátu `.vault`)**
- Volí sa v „Úroveň zabezpečenia“: *Argon2id - 64 MiB, 3 prechody* alebo *256 MiB, 3 prechody* (paralelizmus 1). Argon2id je náročný na pamäť, preto je pomalší a vyžaduje RAM; beží v JavaScripte (namerané v našom izolovanom prostredí: približne 3 s pre 64 MiB v Node a približne 10 s v bezhlavom Chromiu; skutočné telefóny sa netestovali a môžu byť pomalšie a 256 MiB môže na zariadeniach s malou pamäťou zlyhať).
- Kľúč = Argon2id (RFC 9106, verzia 0x13, bez tajomstva/pridružených údajov) z prístupovej frázy v UTF-8 a 16-bajtovej soli, 32-bajtový výstup, použitý priamo ako kľúč AES-256-GCM. Predvolený zostáva PBKDF2.
- Hlavička **verzie 3 = 44 bajtov**: bajty 0-38 ako vo verzii 2, okrem bajtu 6 = `3` a bajtov 7-10 = počet prechodov *t*; bajty 39-42 = pamäť v KiB (uint32 BE); bajt 43 = paralelizmus *p*. AAD = celá 44-bajtová hlavička; šifrovaný text + 16-bajtový tag začínajú na bajte 44. Pri otváraní sa limity vynucujú pred akýmkoľvek odvodzovaním: *t* 1-20, *p* 1-16, pamäť 8p KiB až 1 GiB (upravená hlavička nemôže žiadať viac).
- Kompatibilita: kontajnery v1/v2 (PBKDF2) sa stále otvárajú a stále ich vytvárajú úrovne PBKDF2; **staršie kópie aplikácie nedokážu otvoriť v3** (neznámu verziu odmietnu).
- Implementácia: vlastný kompaktný Argon2id + BLAKE2b v tom istom súbore (bez knižnice). Overené testom `tests/argon2.test.mjs`: oficiálne testovacie vektory RFC 9106 (Argon2d, Argon2i, Argon2id), BLAKE2b voči implementácii v Node a príkladu z RFC 7693, referenčná implementácia argon2-cffi (Python, ak je nainštalovaná) pre p = 1 a 2, nezávisle zostavený kontajner v1/v2 pomocou `node:crypto` sa stále otvára, nezávisle zostavený kontajner v3 (kľúč z argon2-cffi, AES-GCM z `node:crypto`) sa otvára a upravené/absurdné hlavičky sa odmietajú. **Ide o výsledok testu, nie o audit**: implementáciu stále nepreskúmal nezávislý expert a netestovala sa na postranné kanály (JavaScript nezaručuje konštantný čas).

**Plánované / nerealizované**: nezávislý bezpečnostný audit (vyžaduje externého experta). Argon2id je implementovaný ako možnosť (3.1.0); nie je predvolený.

## Upozornenia
- **Nie je nezávisle auditované.** Kód napísal jediný autor, bez externého bezpečnostného auditu; nepoužívajte ho ako jedinú ochranu kritických údajov.
- **Stratené heslo = stratené údaje.** Neexistuje obnovenie. Uchovávajte zálohy a heslo majte na bezpečnom mieste.
- Heslo zostáva v pamäti prehliadača počas celej relácie; napadnuté zariadenie (malvér, rozšírenia) ochranu zruší.

## Údaje a súkromie
Žiadne sieťové požiadavky: stránka má CSP s `connect-src 'self'` a `fetch`/`XMLHttpRequest`/`sendBeacon` sú v kóde zablokované (protokol „Privacy audit“ na stránke). Žiadna telemetria, žiadne externé písma ani skripty. Overené vlastnými testami projektu (nie nezávislý audit): 0 externých požiadaviek pri načítaní. Jediné externé odkazy sú v päte a v okne „O aplikácii“ (otvoria sa až po kliknutí).

## Obmedzenia
Súbory sa čítajú celé do pamäte (pri šifrovaní viackrát): praktický limit je 400 MB na operáciu (testované: 380 MB v poriadku, ≈860 MB zamrzne kartu). Pre väčšie súbory použite desktopový nástroj.

CSP už nepovoľuje `'unsafe-inline'` pre skripty: jediný skript stránky je autorizovaný hashom SHA-256 v značke meta CSP (hash sa musí po každej zmene skriptu prepočítať) a inline obslužné funkcie boli nahradené delegovaním udalostí. Inline štýly zostávajú povolené. Veľké súbory sa spracúvajú celé v pamäti.

## Licencia
MIT, podľa hlavičky `index.html`; pozri `LICENSE`.

Interná kontrola (nie nezávislý audit): 2026-10-10

## História / Zoznam zmien

### 3.1.1 — 2026-10-28
- Kryptografická kontrola kódu od Claude (AI), na požiadanie - **nie nezávislý audit**: správa v `docs/REVIZUIRE-CRIPTO.md`. Opravy (formát súboru nezmenený, súbory z 3.0.1/3.1.0 sa stále otvárajú): prísna kontrola hraníc dešifrovaných údajov; Ctrl+Enter už nespúšťa prekrývajúce sa odvodzovania kľúča; potvrdená slabá prístupová fráza sa už neuchováva v globálnej premennej. Nové testy `tests/cripto.test.mjs`, `tests/cripto-ui.mjs`.

### 2.2.5 — 2026-10-22
- fff-kit 1.1.4: dotykové plochy a minimálna veľkosť textu; opravené dotykové plochy/text

### 2.2.4 — 2026-10-22
- fff-kit 1.1.2: PBKDF2 so 600 000 iteráciami, ochrana proti clickjackingu.

### 2.2.3 — 2026-10-22
- Bezpečnosť: prístupové frázy kratšie ako 12 znakov sa už neprijímajú potichu: aplikácia zobrazí upozornenie (preložené do všetkých 8 jazykov) a vyžaduje výslovné potvrdenie „Napriek tomu zapečatiť“. Absolútne minimum zostáva 4 znaky.

### 2.2.2 — 2026-10-22
- Prístupnostný popis výberu jazyka a pojem „dodatočné autentizované údaje“ (AAD) v sekcii O aplikácii sú teraz preložené do všetkých jazykov.

### 2.2.1 — 2026-10-22
- Názov, meta značky, bezpečnostné upozornenie v päte a aria-labels sa teraz riadia jazykom rozhrania; popis panela fff-kit je lokalizovaný.

### 2.1.0 — 2026-10-14
- Záloha údajov a označovanie (fff-kit).

### 12. októbra 2026 (v2.0.4)
- 2.0.4 — 2026-10-12: v aplikácii sa zobrazuje verzia a dátum poslednej aktualizácie

### 11. októbra 2026 (v2.0.3)
- Veľké súbory: skutočne otestované (Chromium, offline) — 120 MB a 380 MB sa zapečatia a odpečatia identicky (≈5 s každý pri 310 000 iteráciách), no pri ≈860 MB karta pri sťahovaní zamrzne. Preto sa od 150 MB počas operácie zobrazí poznámka „veľké údaje“ a nad 400 MB aplikácia odmietne s jasnou správou (namiesto zamrznutia karty); chyby pamäte majú vlastnú správu, vo všetkých 6 jazykoch. Limit platí aj pre odpečatenie.
- Verzia v2.0.3 v päte.

### 11. októbra 2026 (v2.0.2)
- Živý indikátor „heslá sa zhodujú / ešte sa nezhodujú“ pod potvrdzovacím poľom (`role=status`) a upozornenie na Caps Lock v poliach hesiel, vo všetkých 6 jazykoch; Ctrl/Cmd+Enter pre akciu už existovalo. Testované offline s aktívnym CSP: 0 chýb, axe 0.

### 11. októbra 2026 (v2.0.1)
- Upravený/skrátený obalený blok (neplatný base64, ale so značkami) teraz zobrazí samostatnú správu o integrite („poškodený alebo neúplný“), vo všetkých 6 jazykoch, namiesto „platný obalený blok sa nenašiel“; úprava, ktorá zachová platný base64, stále dáva „nesprávne heslo alebo zmanipulovaný kontajner“.
- CSP: z `script-src` odstránené `'unsafe-inline'` (hash SHA-256 pre jediný skript); 26 inline obslužných funkcií nahradených delegovaním udalostí; testované s aktívnym CSP.
- Obsah je obalený v `<main>` (axe: 0 porušení); predvolená úroveň „Vysoká“ je výslovne zdokumentovaná (zapamätanie poslednej úrovne vysvetľuje možnú „Vyváženú“ po opätovnom otvorení).
- Verzia v2.0.2 v päte.
