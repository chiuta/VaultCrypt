# Jurnal de modificări — VaultCrypt

## 3.3.0 — 2026-11-29

- Nou: la fiecare sigilare apare o confirmare explicită „parolă pierdută = date pierdute” (bifă obligatorie, butonul „Confirmă și sigilez” rămâne dezactivat până la bifare); pentru parole sub 12 caractere confirmarea include și avertismentul de parolă slabă („Sigilează oricum”). Nimic nu se sigilează fără confirmare.
- Nou: după sigilare se afișează SHA-256 al containerului (octeții `.vault`, respectiv ai blocului armurat), cu buton de copiere și nota că nu înlocuiește parola și nu dovedește cine l-a creat. La deschidere, câmpul opțional „Sumă de control SHA-256 așteptată” verifică containerul înainte de derivarea cheii: o sumă care nu coincide oprește operația cu mesaj clar (fișier corupt sau modificat).
- Teste noi pe vectori cunoscuți (`tests/vectori.test.mjs`, 25 de verificări): SHA-256 (FIPS 180-4), PBKDF2-HMAC-SHA256 (RFC 7914 și seria password/salt), AES-256-GCM (NIST, cazul 16), `deriveKey` din aplicație față de `node:crypto`, un container „de aur” cu octeți fixați, suma de control afișată, și caracterizarea indicatorului de forță a parolei (care exista deja; euristică, nu garanție). `tests/cripto-ui.mjs` are un test nou pentru confirmare și sumă de control.
- Algoritmii, formatul `.vault` și numărul de iterații NU s-au schimbat; fișierele create de versiunile anterioare se deschid ca înainte. Textele noi în limbile neromâne sunt traduse asistat de AI și nerevizuite de vorbitori nativi.

## 3.2.3 — 2026-11-20

- fff-kit 1.8.1: când `localStorage`/`sessionStorage` aruncă sau lipsesc (cookie-uri și date de site blocate, WebView fără stocare, `<iframe sandbox>`), kitul pune în loc o stocare în memorie, iar pagina pornește în loc să se oprească; datele nu se păstrează după închiderea paginii
- fff-kit 1.8.1: ghidajul care mărește controalele mici la 44 px măsoară acum și lățimea corpului paginii și a părintelui, deci un rând de butoane nu mai poate ieși din ecran (grupul rămâne neatins când mărirea l-ar depăși)

## 3.2.2 — 2026-11-17

- Compatibilitate cu browsere mai vechi (Chrome/Edge 55+, Firefox 52+, Safari 10.1+/iOS 10.3+): kitul 1.8.0 aduce stratul de compatibilitate (rezerve pentru API-urile care lipsesc în motoarele vechi), iar sintaxa JavaScript mai nouă decât ES2017 a fost înlocuită cu forme echivalente acolo unde exista; expresiile regulate noi și `import()` trec prin rezerve. Fără modificări de funcționalitate intenționate. Verificat cu parser ES2017 și într-un motor vechi simulat, nu pe dispozitive reale.

## 3.2.1 — 2026-11-15

- Nou: butoane de distribuire pe rețele sociale (vertical, pe marginea din stânga; fără scripturi externe, doar linkuri deschise la clic); bara de zoom cu lupă și „potrivire ecran” revine pe marginea din dreapta, centrată pe verticală; corectat afișarea suprapusă la zoom mare (panourile cu înălțimi în vh/vw nu mai ies din ecran).

## 3.2.0 — 2026-11-15

- Nou: accesibilitate pe toate ecranele — butonul „Aa” (mărimea textului, contrast ridicat, fără animații, text lizibil, linkuri subliniate, citire cu voce), săgeata „Înapoi sus” și „Sari la conținut”; fereastra se potrivește mereu ecranului; zoom-ul cu lupă și „potrivire ecran” stau acum pe marginea din stânga (fff-kit 1.6.0).

## 3.1.11 — 2026-11-15

- Nou: texturi fractale hiper-detaliate (fff-texturi 1.1.2) — fundalul și suprafețele mari (carduri, panouri, antete, butoane; filele și dialogurile ascunse la încărcare, când se deschid) primesc un material generat local (WebGL2, fără rețea și fără imagini), care se repetă fără cusătură; culorile aplicației rămân ale ei. Se oprește din dialogul „Transparență” sau cu `?notex=1`.

## 3.1.4 — 2026-11-03

Accesibilitate: meniul „Trimite către…” / „Primește…” stă într-un reper ARIA (regula axe «region»); secțiunea seifului folosește h2. Cod comun din hub.

## 3.1.3 — 2026-11-03

Fila „Chei API”: seiful comun (PBKDF2 + AES-GCM, parolă) pentru cheile API; se trimit către Nexus, AI Liber și ARENA ca plic keys/vault (fișier, clipboard, cod QR, altă filă; niciodată prin link). Cod comun din hub: tools/fff-envelope.js și tools/fff-seif.js (injectat).

## 3.1.2 — 2026-11-02 (reîmprospătare kit)

- Kit reîmprospătat (fără module noi: sincronizarea și istoricul nu sunt activate în această aplicație, fiindcă păstrează secrete). Versiunea aplicației nu se schimbă.

## 3.1.2 — 2026-10-31

Doar interfață (accesibilitate pe telefon, 360×740): caseta „seal-wipe” 13 → 24 px; versiunea din subsol aliniată. Fără alte schimbări de comportament.

## 3.1.1 — 2026-10-28 (anterior: 3.1.0)
Revizuire de cod criptografică făcută de Claude (AI), la cerere: **NU este audit independent** și nu înlocuiește unul. Raport: `docs/REVIZUIRE-CRIPTO.md`. Formatul `.vault` și derivarea cheii NU s-au schimbat; fișierele create cu 3.0.1/3.1.0 se deschid (verificat cu containere generate din interfața 3.1.0, `tests/fixtures-compat.json`).
- Corectat: `parsePayload` accepta conținut autentic dar malformat (trunchiat, lungimi peste capăt, până la 65.535 de intrări fantomă) și raporta succes; acum orice citire în afara limitelor dă eroare. Containerele create de aplicație au payload exact și nu sunt afectate.
- Corectat: Ctrl+Enter în timpul sigilării/deschiderii pornea derivări de cheie simultane (fiecare Argon2id poate aloca 64/256 MiB); acum se ignoră cât timp o operație rulează.
- Corectat: parola slabă confirmată cu „Sigilează oricum” rămânea într-o variabilă globală (`weakAckPass`) pe toată sesiunea; confirmarea se consumă acum la prima folosire.
- Teste noi: `tests/cripto.test.mjs` (52 de verificări: compatibilitate 3.1.0, alterarea antetului/versiunii/ciphertextului, antete absurde, conținut malformat, unicitate sare/IV, decriptare independentă v2/v3, armură, caracterizarea parolei) și `tests/cripto-ui.mjs` (7 teste în browser). Fiecare corecție are un test care eșuează pe 3.1.0 și trece pe 3.1.1.
- `tests/shares.mjs`: două verificări depășite de 3.1.0 au fost actualizate (nivelurile Argon2id nu sunt numere de iterații; cheia i18n `vi_ok_a2` există doar în en/ro). Aplicația nu era afectată.
- Constatări rămase ca recomandări (nu s-au modificat, cer decizie sau schimbă comportamentul): indicatorul de forță a parolei supraestimează parole previzibile; parola nu e normalizată Unicode (ș/ş, NFC/NFD); limite și anulare la deschiderea cu parametri KDF mari; ștergerea/clipboard-ul; vezi raportul.
- Neverificabil aici: timp constant/canale auxiliare în JavaScript, memoria browserului, telefoane reale, lanțul de livrare. Auditul independent (expert extern) rămâne planificat.

## 3.1.0 — 2026-10-27 (anterior: 3.0.1)
- NOU, opțional și retrocompatibil: niveluri **Argon2id** (64 MiB / 256 MiB, 3 treceri) la sigilare, într-un format nou `.vault` versiunea 3 (antet de 44 de octeți: t, m, p). PBKDF2 rămâne implicit; containerele v1/v2 se deschid neschimbat. Schema existentă (PBKDF2 + AES-256-GCM, antet de 39 de octeți) NU s-a modificat.
- Implementare proprie (Argon2id + BLAKE2b, fără bibliotecă). Teste noi `tests/argon2.test.mjs`: vectorii oficiali RFC 9106 (d/i/id), BLAKE2b față de Node, argon2-cffi ca referință independentă, containere v1/v2 construite independent și deschise, container v3 construit independent și deschis, antete alterate/absurde refuzate. Rezultat de test, nu audit.
- Limite la deschiderea v3 (t ≤ 20, p ≤ 16, m ≤ 1 GiB), verificate înainte de derivare. Verificarea de structură (Instrumente) recunoaște v3.
- Texte noi (RO, EN): niveluri, notă de durată, specificația din fereastra „Despre”, README. Celelalte 6 limbi: etichetele noi cad pe engleză (netraduse).
- Rămâne planificat: audit independent (expert extern). Netestat pe telefoane reale (timp/memorie la Argon2id).

## 3.0.1 — 2026-10-27 (anterior: 3.0.0)
Doar texte și documentare; schema criptografică NU s-a schimbat.
- README (EN, RO): secțiune nouă „Detalii criptografice și formatul fișierului”, citită din cod: PBKDF2-HMAC-SHA-256 (600.000 / 1.000.000 iterații, sare 16 octeți), AES-256-GCM (IV 12 octeți, etichetă 128 biți, AAD = antet de 39 octeți), structura `.vault` v1/v2, blocul „armurat”, ce nu ascunde containerul, părțile Shamir, copia `.fff.json`.
- Avertisment „neauditat independent” afișat vizibil sub antetul aplicației (textul tradus exista deja în cele 8 limbi; era doar în subsol).
- „Stare: experimental” și „Offline: complet” în toate cele 8 README.
- Planificat / nefăcut: audit independent (necesită expert extern), opțiune Argon2 (ar schimba formatul).

## 3.0.0 — 2026-10-26
- Seif cu secrete partajate (Shamir k din n, coduri QR).
