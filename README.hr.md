# VaultCrypt

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · **Hrvatski** · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

**Verzija:** 3.2.3 · **Posljednje ažuriranje:** 2026-11-22

**Status:** eksperimentalno · **Izvan mreže:** potpuno

Jezici sučelja: **Română, English, Français, Italiano, Español, Português (PT), Deutsch, Magyar**

**Uživo / demo:** https://chiuta.github.io/VaultCrypt/

![VaultCrypt — snimka zaslona](screenshot.en.png)

Šifriranje i dešifriranje datoteka i teksta u pregledniku, u jednoj datoteci `index.html` (8 jezika), uz generator lozinki i kontrolne zbrojeve.

## Kako radi (prema kodu)
- Ključ se iz lozinke izvodi pomoću PBKDF2-HMAC-SHA-256 (600 000 / 1 000 000 iteracija; zadana razina „Visoka“ = 600 000; posljednja razina korištena pri zapečaćivanju pamti se lokalno u `localStorage`, ključ `vaultcrypt.sec`), nasumična 16-bajtna sol.
- Šifriranje AES-256-GCM (Web Crypto) s nasumičnim 12-bajtnim IV-om; zaglavlje spremnika (39 bajtova) autentificira se kao dodatni podaci.
- Format `.vault` (čarobni bajtovi `VCRYPT`, verzija 1/2, i 3 za neobavezne razine Argon2id) ili tekstualni „oklopljeni“ blok za poruke.
- Generirane lozinke koriste `crypto.getRandomValues`. Kontrolni zbrojevi: SHA-256/384/512 i SHA-1 (SHA-1 je slab; koristite ga samo za provjeru cjelovitosti datoteke, ne za sigurnost).

## Kriptografski detalji i format datoteke (pročitano iz koda, 3.1.0)

> **Nije neovisno revidirano.** Shema u nastavku dokumentirana je točno onako kako je implementira trenutni kod. To je opis, a ne jamstvo sigurnosti, i nije ga pregledao vanjski kriptograf.

> **Pregled koda umjetnom inteligencijom, a ne revizija.** Kriptografski pregled koda na zahtjev je obavio Claude (AI): vidi [`docs/REVIZUIRE-CRIPTO.md`](docs/REVIZUIRE-CRIPTO.md) (na rumunjskom, sa sažetkom na engleskom na početku) za model prijetnji, što je provjereno, nalaze po ozbiljnosti, što se nije moglo provjeriti i ograničenja. To **nije** neovisna revizija, ne zamjenjuje je i ne proglašava aplikaciju sigurnom. Verzija 3.1.1 ispravlja tri manje greške pronađene tim pregledom bez promjene formata datoteke.

**Izvođenje ključa (KDF)**
- Zadani algoritam: **PBKDF2** s HMAC-SHA-256 (Web Crypto `deriveKey`); spremnici v1/v2 nepromijenjeni su. Od verzije 3.1.0 postoji i **neobavezna razina Argon2id** (vidi dolje); scrypt se ne koristi.
- Iteracije: **600 000** („Visoka“, zadano) ili **1 000 000** („Paranoična“). Broj je pohranjen u zaglavlju spremnika; pri otvaranju prihvaćaju se vrijednosti od 1 do 10 000 000 (sve ostalo se odbija kako izmijenjeno zaglavlje ne bi zamrznulo preglednik). Stariji spremnici mogu imati manji broj (npr. 310 000) i dalje se otvaraju.
- Sol: 16 nasumičnih bajtova (`crypto.getRandomValues`), nova za svaki spremnik.
- Lozinka (fraza): UTF-8 bajtovi teksta točno kako je upisan, **bez normalizacije Unicodea** (sigurnosna kopija `.fff.json`, zasebna značajka, normalizira u NFC). Najmanje 4 znaka; ispod 12 aplikacija upozorava i traži izričito „Ipak zapečati“.
- Izvedeni ključ: AES-256, neizvoziv.

**Šifriranje**
- **AES-256-GCM** (Web Crypto), nasumični 12-bajtni IV, 128-bitna oznaka autentifikacije (zadana vrijednost Web Cryptoa; kod ne postavlja `tagLength`).
- Dodatni autentificirani podaci (AAD): cijelo 39-bajtno zaglavlje u otvorenom obliku, pa promjena broja iteracija, soli ili IV-a uzrokuje neuspjeh dešifriranja.
- Pogrešna lozinka te oštećena ili izmijenjena datoteka daju istu GCM pogrešku; aplikacija ih ne može razlikovati.

**Raspored spremnika `.vault` (verzija 2; isti se bajtovi koriste za oklopljeni tekstualni blok)**

| Bajtovi | Sadržaj |
|---|---|
| 0-5 | čarobni bajtovi `VCRYPT` (`56 43 52 59 50 54`) |
| 6 | verzija (`2`; spremnici verzije `1` i dalje se čitaju) |
| 7-10 | iteracije PBKDF2, 32-bitni cijeli broj bez predznaka, big-endian |
| 11-26 | sol, 16 bajtova |
| 27-38 | IV, 12 bajtova |
| 39+ | šifrat AES-GCM nakon kojeg slijedi 16-bajtna oznaka |

Otvoreni tekst prije šifriranja (v2): `broj datoteka` (uint16 BE), zatim za svaku datoteku `duljina imena` (uint16 BE), `ime` (UTF-8), `duljina podataka` (uint32 BE), `podaci`. Ograničenja formata: 65 535 datoteka, 65 535 bajtova po imenu, manje od 4 GiB po datoteci; sama aplikacija staje na otprilike 400 MB po operaciji. Verzija 1: jedna datoteka, `duljina imena` (uint16 BE) + `ime` + podaci. Za tekstualnu poruku jedini zapis ima prazno ime.

**Oklopljeni tekstualni blok**: `-----BEGIN VAULTCRYPT MESSAGE-----`, spremnik u Base64 prelomljen na 64 znaka, `-----END VAULTCRYPT MESSAGE-----`.

**Što spremnik ne skriva**: svoju veličinu (duljina šifrata otkriva duljinu otvorenog teksta; nema nadopune), broj iteracija i činjenicu da je riječ o VaultCrypt spremniku (čarobni bajtovi). Imena datoteka i broj datoteka nalaze se unutar šifriranog dijela. Nema kompresije, datoteke ključa ni oporavka.

**Dijelovi za oporavak (Shamir, kartica „Shares“)**: dijele samo lozinku (ili drugu kratku tajnu, do 1024 bajta), ne mijenjaju format spremnika. Shamir (k, n) nad GF(2^8) s polinomom AES 0x11B, svježi nasumični koeficijenti iz `crypto.getRandomValues`, n do 16, x = 1..n. Tajna se nadopunjuje do višekratnika od 64 bajta i s njom se dijeli 4-bajtna kontrolna oznaka (SHA-256 od `"VCS1"` plus nadopunjeni dio). Tekst dijela: `VCS1:` + Base32 skupine (i kao QR kod), s CRC-om koji otkriva samo tipfelere. Dijelovi **nisu šifrirani**: svatko tko ima k njih može obnoviti tajnu.

**Šifrirana sigurnosna kopija podataka aplikacije (`.fff.json`, fff-kit)**: PBKDF2-HMAC-SHA-256 sa 600 000 iteracija (pri uvozu se prihvaća 100 000 do 5 000 000), 16-bajtna sol, AES-256-GCM s 12-bajtnim IV-om, AAD `fff-bundle-enc|1|<app slug>`, lozinka normalizirana u NFC, najmanje 12 znakova. JSON omotnica: `format`, `schema`, `app`, `kdf`, `iter`, `salt`, `iv`, `ct` (Base64).

**Neobavezni Argon2id (3.1.0, nova verzija 3 formata `.vault`)**
- Bira se u „Razina sigurnosti“: *Argon2id - 64 MiB, 3 prolaza* ili *256 MiB, 3 prolaza* (paralelizam 1). Argon2id je memorijski zahtjevan, pa je sporiji i treba RAM; izvodi se u JavaScriptu (izmjereno u našem izoliranom okruženju: oko 3 s za 64 MiB u Nodeu i oko 10 s u Chromiumu bez sučelja; stvarni telefoni nisu testirani i mogu biti sporiji, a 256 MiB može zakazati na uređajima s malo memorije).
- Ključ = Argon2id (RFC 9106, verzija 0x13, bez tajne/pridruženih podataka) UTF-8 lozinke i 16-bajtne soli, izlaz od 32 bajta, izravno korišten kao ključ AES-256-GCM. Zadani ostaje PBKDF2.
- Zaglavlje **verzije 3 = 44 bajta**: bajtovi 0-38 kao u verziji 2, osim bajta 6 = `3` i bajtova 7-10 = broj prolaza *t*; bajtovi 39-42 = memorija u KiB (uint32 BE); bajt 43 = paralelizam *p*. AAD = cijelo 44-bajtno zaglavlje; šifrat + 16-bajtna oznaka počinju od bajta 44. Pri otvaranju ograničenja se provode prije bilo kakvog izvođenja: *t* 1-20, *p* 1-16, memorija 8p KiB do 1 GiB (izmijenjeno zaglavlje ne može tražiti više).
- Kompatibilnost: spremnici v1/v2 (PBKDF2) i dalje se otvaraju i i dalje ih stvaraju razine PBKDF2; **starije kopije aplikacije ne mogu otvoriti v3** (odbijaju nepoznatu verziju).
- Implementacija: vlastiti kompaktni Argon2id + BLAKE2b u istoj datoteci (bez biblioteke). Provjereno testom `tests/argon2.test.mjs`: službeni testni vektori RFC 9106 (Argon2d, Argon2i, Argon2id), BLAKE2b prema implementaciji u Nodeu i primjeru iz RFC 7693, referentna implementacija argon2-cffi (Python, ako je instalirana) za p = 1 i 2, neovisno izgrađen spremnik v1/v2 pomoću `node:crypto` i dalje se otvara, neovisno izgrađen spremnik v3 (ključ iz argon2-cffi, AES-GCM iz `node:crypto`) otvara se, a izmijenjena/apsurdna zaglavlja odbijaju se. **To je rezultat testa, a ne revizija**: implementaciju još nije neovisno pregledao stručnjak i nije testirana na bočne kanale (JavaScript ne nudi jamstvo konstantnog vremena).

**Planirano / nije učinjeno**: neovisna sigurnosna revizija (potreban je vanjski stručnjak). Argon2id je implementiran kao opcija (3.1.0); nije zadan.

## Upozorenja
- **Nije neovisno revidirano.** Kod je napisao jedan autor, bez vanjske sigurnosne revizije; ne koristite ga kao jedinu zaštitu kritičnih podataka.
- **Izgubljena lozinka = izgubljeni podaci.** Oporavka nema. Čuvajte sigurnosne kopije i lozinku pohranite na sigurno mjesto.
- Lozinka ostaje u memoriji preglednika tijekom sesije; kompromitiran uređaj (zlonamjerni softver, ekstenzije) poništava zaštitu.

## Podaci i privatnost
Nema mrežnih zahtjeva: stranica ima CSP s `connect-src 'self'`, a `fetch`/`XMLHttpRequest`/`sendBeacon` blokirani su u kodu (zapisnik „Privacy audit“ na stranici). Nema telemetrije, vanjskih fontova ni skripti. Provjereno vlastitim testovima projekta (nije neovisna revizija): 0 vanjskih zahtjeva pri učitavanju. Jedine vanjske veze nalaze se u podnožju i u prozoru „O aplikaciji“ (otvaraju se samo na klik).

## Ograničenja
Datoteke se čitaju u cijelosti u memoriju (nekoliko puta tijekom šifriranja): praktično ograničenje je 400 MB po operaciji (testirano: 380 MB u redu, ≈860 MB zamrzava karticu). Za veće datoteke koristite desktop alat.

CSP više ne dopušta `'unsafe-inline'` za skripte: jedina skripta stranice odobrena je SHA-256 sažetkom u meta oznaci CSP-a (sažetak se mora ponovno izračunati nakon svake promjene skripte), a inline rukovatelji zamijenjeni su delegiranjem događaja. Inline stilovi i dalje su dopušteni. Velike datoteke obrađuju se u cijelosti u memoriji.

## Licencija
MIT, prema zaglavlju `index.html`; vidi `LICENSE`.

Interna provjera (nije neovisna revizija): 2026-10-10

## Povijest / Popis promjena

### 3.1.1 — 2026-10-28
- Kriptografski pregled koda koji je na zahtjev obavio Claude (AI) - **nije neovisna revizija**: izvješće u `docs/REVIZUIRE-CRIPTO.md`. Ispravci (format datoteke nepromijenjen, datoteke iz 3.0.1/3.1.0 i dalje se otvaraju): stroga provjera granica dešifriranog sadržaja; Ctrl+Enter više ne pokreće preklapajuća izvođenja ključa; potvrđena slaba lozinka više se ne drži u globalnoj varijabli. Novi testovi `tests/cripto.test.mjs`, `tests/cripto-ui.mjs`.

### 2.2.5 — 2026-10-22
- fff-kit 1.1.4: dodirne površine i najmanja veličina teksta; ispravljene dodirne površine/tekst

### 2.2.4 — 2026-10-22
- fff-kit 1.1.2: PBKDF2 sa 600 000 iteracija, zaštita od clickjackinga.

### 2.2.3 — 2026-10-22
- Sigurnost: lozinke kraće od 12 znakova više se ne prihvaćaju šutke: aplikacija prikazuje upozorenje (prevedeno na svih 8 jezika) i zahtijeva izričitu potvrdu „Ipak zapečati“. Apsolutni minimum ostaje 4 znaka.

### 2.2.2 — 2026-10-22
- Oznaka pristupačnosti izbornika jezika i pojam „dodatni autentificirani podaci“ (AAD) u odjeljku O aplikaciji sada su prevedeni na sve jezike.

### 2.2.1 — 2026-10-22
- Naslov, meta oznake, sigurnosno upozorenje u podnožju i aria-labels sada slijede jezik sučelja; opis ploče fff-kit je lokaliziran.

### 2.1.0 — 2026-10-14
- Sigurnosna kopija podataka i označavanje (fff-kit).

### 12. listopada 2026. (v2.0.4)
- 2.0.4 — 2026-10-12: u aplikaciji se prikazuju verzija i datum posljednjeg ažuriranja

### 11. listopada 2026. (v2.0.3)
- Velike datoteke: stvarno testirano (Chromium, izvan mreže) — 120 MB i 380 MB zapečaćuju se i otpečaćuju identično (≈5 s svaka pri 310 000 iteracija), ali pri ≈860 MB kartica se zamrzava pri preuzimanju. Zato se od 150 MB tijekom operacije prikazuje napomena „veliki podaci“, a iznad 400 MB aplikacija odbija s jasnom porukom (umjesto zamrzavanja kartice); pogreške memorije imaju vlastitu poruku, na svih 6 jezika. Ograničenje vrijedi i za otpečaćivanje.
- Verzija v2.0.3 u podnožju.

### 11. listopada 2026. (v2.0.2)
- Indikator uživo „lozinke se podudaraju / još se ne podudaraju“ ispod polja za potvrdu (`role=status`) i upozorenje o Caps Locku u poljima za lozinke, na svih 6 jezika; Ctrl/Cmd+Enter za radnju već je postojao. Testirano izvan mreže s aktivnim CSP-om: 0 pogrešaka, axe 0.

### 11. listopada 2026. (v2.0.1)
- Izmijenjeni/skraćeni oklopljeni blok (neispravan base64, ali s prisutnim oznakama) sada prikazuje zasebnu poruku o cjelovitosti („oštećen ili nepotpun“), na svih 6 jezika, umjesto „valjani oklopljeni blok nije pronađen“; izmjena koja zadržava valjani base64 i dalje daje „pogrešna lozinka ili izmijenjen spremnik“.
- CSP: uklonjen `'unsafe-inline'` iz `script-src` (SHA-256 sažetak za jedinu skriptu); 26 inline rukovatelja zamijenjeno je delegiranjem događaja; testirano s aktivnim CSP-om.
- Sadržaj je omotan u `<main>` (axe: 0 povreda); zadana razina „Visoka“ izričito je dokumentirana (pamćenje posljednje razine objašnjava moguću „Uravnoteženu“ pri ponovnom otvaranju).
- Verzija v2.0.2 u podnožju.
