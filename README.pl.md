# VaultCrypt

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · **Polski** · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

**Wersja:** 3.2.3 · **Ostatnia aktualizacja:** 2026-11-22

**Status:** eksperymentalny · **Offline:** pełne

Języki interfejsu: **Română, English, Français, Italiano, Español, Português (PT), Deutsch, Magyar**

**Na żywo / demo:** https://chiuta.github.io/VaultCrypt/

![VaultCrypt — zrzut ekranu](screenshot.en.png)

Szyfrowanie i odszyfrowywanie plików oraz tekstu w przeglądarce, w jednym pliku `index.html` (8 języków), a także generator haseł i sumy kontrolne.

## Jak to działa (na podstawie kodu)
- Klucz wyprowadzany z hasła za pomocą PBKDF2-HMAC-SHA-256 (600 000 / 1 000 000 iteracji; domyślnie „Wysoki” = 600 000; ostatni poziom użyty przy zapieczętowaniu jest zapamiętywany lokalnie w `localStorage`, klucz `vaultcrypt.sec`), losowa 16-bajtowa sól.
- Szyfrowanie AES-256-GCM (Web Crypto) z losowym 12-bajtowym IV; nagłówek kontenera (39 bajtów) jest uwierzytelniany jako dane dodatkowe.
- Format `.vault` (znacznik `VCRYPT`, wersja 1/2, a 3 dla opcjonalnych poziomów Argon2id) lub tekstowy blok „w pancerzu” (armored) dla wiadomości.
- Wygenerowane hasła używają `crypto.getRandomValues`. Sumy kontrolne: SHA-256/384/512 i SHA-1 (SHA-1 jest słaby; używaj go tylko do sprawdzania integralności plików, nie do bezpieczeństwa).

## Szczegóły kryptograficzne i format pliku (odczytane z kodu, 3.1.0)

> **Brak niezależnego audytu.** Poniższy schemat jest udokumentowany dokładnie tak, jak implementuje go obecny kod. Jest to opis, a nie gwarancja bezpieczeństwa, i nie został zweryfikowany przez zewnętrznego kryptografa.

> **Przegląd kodu przez AI, nie audyt.** Kryptograficzny przegląd kodu został wykonany przez Claude (AI) na życzenie: zobacz [`docs/REVIZUIRE-CRIPTO.md`](docs/REVIZUIRE-CRIPTO.md) (po rumuńsku, z angielskim streszczeniem na początku) — model zagrożeń, co sprawdzono, ustalenia według wagi, czego nie dało się zweryfikować oraz ograniczenia. **Nie** jest to niezależny audyt, nie zastępuje go i nie stwierdza, że aplikacja jest bezpieczna. Wersja 3.1.1 naprawia trzy drobne błędy znalezione w tym przeglądzie, bez zmiany formatu pliku.

**Wyprowadzanie klucza (KDF)**
- Algorytm domyślny: **PBKDF2** z HMAC-SHA-256 (Web Crypto `deriveKey`); kontenery v1/v2 pozostają bez zmian. Od wersji 3.1.0 istnieje także **opcjonalny poziom Argon2id** (patrz niżej); scrypt nie jest używany.
- Iteracje: **600 000** („Wysoki”, domyślnie) lub **1 000 000** („Paranoiczny”). Liczba jest zapisana w nagłówku kontenera; przy otwieraniu akceptowane są wartości od 1 do 10 000 000 (wszystko inne jest odrzucane, aby spreparowany nagłówek nie zawiesił przeglądarki). Starsze kontenery mogą mieć niższe wartości (np. 310 000) i nadal się otwierają.
- Sól: 16 losowych bajtów (`crypto.getRandomValues`), nowa dla każdego kontenera.
- Fraza hasłowa: bajty UTF-8 tekstu dokładnie tak, jak został wpisany, **bez normalizacji Unicode** (kopia zapasowa `.fff.json`, odrębna funkcja, normalizuje do NFC). Minimum 4 znaki; poniżej 12 aplikacja ostrzega i prosi o wyraźne „Zapieczętuj mimo to”.
- Klucz pochodny: AES-256, nieeksportowalny.

**Szyfrowanie**
- **AES-256-GCM** (Web Crypto), losowy 12-bajtowy IV, 128-bitowy znacznik uwierzytelniania (domyślny w Web Crypto; kod nie ustawia `tagLength`).
- Dodatkowe dane uwierzytelniane (AAD): cały 39-bajtowy nagłówek jawny, więc zmiana liczby iteracji, soli lub IV powoduje niepowodzenie odszyfrowania.
- Błędna fraza hasłowa oraz uszkodzony lub zmanipulowany plik dają ten sam błąd GCM; aplikacja nie potrafi ich odróżnić.

**Układ kontenera `.vault` (wersja 2; te same bajty są używane dla tekstowego bloku „w pancerzu”)**

| Bajty | Zawartość |
|---|---|
| 0-5 | znacznik `VCRYPT` (`56 43 52 59 50 54`) |
| 6 | wersja (`2`; kontenery wersji `1` są nadal odczytywane) |
| 7-10 | iteracje PBKDF2, 32-bitowa liczba bez znaku, big-endian |
| 11-26 | sól, 16 bajtów |
| 27-38 | IV, 12 bajtów |
| 39+ | tekst zaszyfrowany AES-GCM, a po nim 16-bajtowy znacznik |

Dane jawne przed szyfrowaniem (v2): `file count` (uint16 BE), następnie dla każdego pliku `name length` (uint16 BE), `name` (UTF-8), `data length` (uint32 BE), `data`. Ograniczenia formatu: 65 535 plików, 65 535 bajtów na nazwę, poniżej 4 GiB na plik; sama aplikacja zatrzymuje się przy około 400 MB na operację. Wersja 1: jeden plik, `name length` (uint16 BE) + `name` + dane. W przypadku wiadomości tekstowej jedyny wpis ma pustą nazwę.

**Tekstowy blok „w pancerzu” (armored)**: `-----BEGIN VAULTCRYPT MESSAGE-----`, kontener w Base64 zawinięty co 64 znaki, `-----END VAULTCRYPT MESSAGE-----`.

**Czego kontener nie ukrywa**: swojego rozmiaru (długość szyfrogramu ujawnia długość tekstu jawnego; nie ma dopełnienia), liczby iteracji oraz faktu, że jest to kontener VaultCrypt (bajty znacznika). Nazwy plików i liczba plików znajdują się w części zaszyfrowanej. Nie ma kompresji, pliku klucza ani odzyskiwania.

**Udziały odzyskiwania (Shamir, karta „Shares”)**: dzielą wyłącznie frazę hasłową (lub inny krótki sekret, do 1024 bajtów), nie zmieniają formatu kontenera. Shamir (k, n) nad GF(2^8) z wielomianem AES 0x11B, świeże losowe współczynniki z `crypto.getRandomValues`, n do 16, x = 1..n. Sekret jest dopełniany do wielokrotności 64 bajtów, a razem z nim współdzielony jest 4-bajtowy znacznik kontrolny (SHA-256 z `"VCS1"` oraz dopełnionej części). Tekst udziału: `VCS1:` + grupy Base32 (także jako kod QR), z CRC, które wykrywa jedynie literówki. Udziały **nie są szyfrowane**: każdy, kto posiada k z nich, może odtworzyć sekret.

**Zaszyfrowana kopia zapasowa danych aplikacji (`.fff.json`, fff-kit)**: PBKDF2-HMAC-SHA-256 z 600 000 iteracji (przy imporcie akceptowane: od 100 000 do 5 000 000), 16-bajtowa sól, AES-256-GCM z 12-bajtowym IV, AAD `fff-bundle-enc|1|<app slug>`, fraza hasłowa znormalizowana do NFC, minimum 12 znaków. Koperta JSON: `format`, `schema`, `app`, `kdf`, `iter`, `salt`, `iv`, `ct` (Base64).

**Opcjonalny Argon2id (3.1.0, nowa wersja 3 formatu `.vault`)**
- Wybierany w „Poziomie bezpieczeństwa”: *Argon2id - 64 MiB, 3 przebiegi* lub *256 MiB, 3 przebiegi* (równoległość 1). Argon2id jest pamięciochłonny (memory-hard), więc jest wolniejszy i wymaga pamięci RAM; działa w JavaScript (zmierzone w naszym środowisku testowym: około 3 s dla 64 MiB w Node i około 10 s w headless Chromium; prawdziwych telefonów nie testowano i mogą być wolniejsze, a 256 MiB może się nie powieść na urządzeniach z małą ilością pamięci).
- Klucz = Argon2id (RFC 9106, wersja 0x13, bez sekretu/danych skojarzonych) z frazy hasłowej w UTF-8 i 16-bajtowej soli, 32-bajtowe wyjście, używane bezpośrednio jako klucz AES-256-GCM. Domyślnie pozostaje PBKDF2.
- Nagłówek **wersji 3 = 44 bajty**: bajty 0-38 jak w wersji 2, z wyjątkiem bajtu 6 = `3` i bajtów 7-10 = liczba przebiegów *t*; bajty 39-42 = pamięć w KiB (uint32 BE); bajt 43 = równoległość *p*. AAD = cały 44-bajtowy nagłówek; szyfrogram + 16-bajtowy znacznik zaczynają się od bajtu 44. Przy otwieraniu ograniczenia są egzekwowane przed jakimkolwiek wyprowadzaniem klucza: *t* 1-20, *p* 1-16, pamięć od 8p KiB do 1 GiB (spreparowany nagłówek nie może zażądać więcej).
- Zgodność: kontenery v1/v2 (PBKDF2) nadal się otwierają i są nadal tworzone przez poziomy PBKDF2; **starsze kopie aplikacji nie mogą otworzyć v3** (odrzucają nieznaną wersję).
- Implementacja: własny, zwarty Argon2id + BLAKE2b w tym samym pliku (bez biblioteki). Zweryfikowana przez `tests/argon2.test.mjs`: oficjalne wektory testowe RFC 9106 (Argon2d, Argon2i, Argon2id), BLAKE2b względem implementacji Node i przykładu z RFC 7693, referencyjna implementacja argon2-cffi (Python, jeśli zainstalowana) dla p = 1 i 2, kontener v1/v2 zbudowany niezależnie za pomocą `node:crypto` nadal się otwiera, kontener v3 zbudowany niezależnie (klucz z argon2-cffi, AES-GCM z `node:crypto`) otwiera się, a zmanipulowane/absurdalne nagłówki są odrzucane. **To wynik testów, nie audyt**: implementacja nadal nie została niezależnie zweryfikowana i nie była testowana pod kątem kanałów bocznych (JavaScript nie daje gwarancji stałego czasu wykonania).

**Planowane / niezrobione**: niezależny audyt bezpieczeństwa (wymaga zewnętrznego eksperta). Argon2id jest zaimplementowany jako opcja (3.1.0); nie jest domyślny.

## Ostrzeżenia
- **Brak niezależnego audytu.** Kod napisany przez jednego autora, bez zewnętrznego audytu bezpieczeństwa; nie używaj go jako jedynej ochrony danych krytycznych.
- **Utracone hasło = utracone dane.** Nie ma odzyskiwania. Rób kopie zapasowe i przechowuj hasło w bezpiecznym miejscu.
- Hasło pozostaje w pamięci przeglądarki przez czas trwania sesji; skompromitowane urządzenie (złośliwe oprogramowanie, rozszerzenia) niweczy ochronę.

## Dane i prywatność
Brak żądań sieciowych: strona ma CSP z `connect-src 'self'`, a `fetch`/`XMLHttpRequest`/`sendBeacon` są zablokowane w kodzie (dziennik „Privacy audit” na stronie). Brak telemetrii, brak zewnętrznych czcionek i skryptów. Sprawdzone we własnych testach projektu (nie jest to niezależny audyt): 0 żądań zewnętrznych przy ładowaniu. Jedyne odnośniki zewnętrzne to te w stopce i w oknie „O programie” (otwierają się tylko po kliknięciu).

## Ograniczenia
Pliki są wczytywane w całości do pamięci (kilkukrotnie podczas szyfrowania): praktyczny limit to 400 MB na operację (przetestowano: 380 MB działa, ≈860 MB zawiesza kartę). W przypadku większych plików użyj narzędzia desktopowego.

CSP nie zezwala już na `'unsafe-inline'` dla skryptów: jedyny skrypt strony jest autoryzowany przez skrót SHA-256 w znaczniku meta CSP (skrót trzeba przeliczyć po każdej zmianie skryptu), a procedury obsługi wbudowane w znaczniki zastąpiono delegowaniem zdarzeń. Style wbudowane pozostają dozwolone. Duże pliki są przetwarzane w całości w pamięci.

## Licencja
MIT, zgodnie z nagłówkiem `index.html`; zobacz `LICENSE`.

Kontrola wewnętrzna (nie jest to niezależny audyt): 2026-10-10

## Historia / Dziennik zmian

### 3.1.1 — 2026-10-28
- Kryptograficzny przegląd kodu przez Claude (AI), na życzenie — **nie jest to niezależny audyt**: raport w `docs/REVIZUIRE-CRIPTO.md`. Poprawki (format pliku bez zmian, pliki 3.0.1/3.1.0 nadal się otwierają): ścisłe sprawdzanie granic odszyfrowanych danych; Ctrl+Enter nie uruchamia już nakładających się wyprowadzeń klucza; potwierdzona słaba fraza hasłowa nie jest już przechowywana w zmiennej globalnej. Nowe testy `tests/cripto.test.mjs`, `tests/cripto-ui.mjs`.

### 2.2.5 — 2026-10-22
- fff-kit 1.1.4: obszary dotykowe i minimalny rozmiar tekstu; poprawiono obszary dotykowe/tekst

### 2.2.4 — 2026-10-22
- fff-kit 1.1.2: PBKDF2 z 600 000 iteracji, ochrona przed clickjackingiem.

### 2.2.3 — 2026-10-22
- Bezpieczeństwo: frazy hasłowe krótsze niż 12 znaków nie są już akceptowane po cichu: aplikacja wyświetla ostrzeżenie (przetłumaczone na wszystkie 8 języków) i wymaga wyraźnego potwierdzenia „Zapieczętuj mimo to”. Bezwzględne minimum pozostaje 4 znaki.

### 2.2.2 — 2026-10-22
- etykieta dostępności selektora języka oraz termin „dodatkowe dane uwierzytelniane” (AAD) w sekcji „O programie” są teraz przetłumaczone na wszystkie języki.

### 2.2.1 — 2026-10-22
- Tytuł, znaczniki meta, ostrzeżenie o bezpieczeństwie w stopce i etykiety aria-label odpowiadają teraz językowi interfejsu; opis panelu fff-kit jest zlokalizowany.

### 2.1.0 — 2026-10-14
- Kopia zapasowa danych i etykietowanie (fff-kit).

### 12 października 2026 (v2.0.4)
- 2.0.4 — 2026-10-12: wersja i data ostatniej aktualizacji są wyświetlane w aplikacji

### 11 października 2026 (v2.0.3)
- Duże pliki: naprawdę przetestowane (Chromium, offline) — 120 MB i 380 MB są zapieczętowywane i odpieczętowywane identycznie (≈5 s każdy przy 310 000 iteracji), ale przy ≈860 MB karta zawiesza się podczas pobierania. Dlatego od 150 MB podczas operacji pojawia się uwaga o „dużych danych”, a powyżej 400 MB aplikacja odmawia z czytelnym komunikatem (zamiast zawieszać kartę); błędy pamięci mają własny komunikat, we wszystkich 6 językach. Limit dotyczy także odpieczętowywania.
- Wersja v2.0.3 w stopce.

### 11 października 2026 (v2.0.2)
- Wskaźnik na żywo „hasła są zgodne / jeszcze nie są zgodne” pod polem potwierdzenia (`role=status`) oraz ostrzeżenie o Caps Lock przy polach haseł, we wszystkich 6 językach; Ctrl/Cmd+Enter dla akcji już istniało. Przetestowano offline z aktywnym CSP: 0 błędów, axe 0.

### 11 października 2026 (v2.0.1)
- Zmodyfikowany/obcięty blok „w pancerzu” (nieprawidłowy base64, ale ze znacznikami) pokazuje teraz osobny komunikat o integralności („uszkodzony lub niekompletny”), we wszystkich 6 językach, zamiast „nie znaleziono prawidłowego bloku”; modyfikacja, która zachowuje poprawność base64, nadal daje „błędne hasło lub zmanipulowany kontener”.
- CSP: usunięto `'unsafe-inline'` z `script-src` (skrót SHA-256 dla jedynego skryptu); 26 procedur obsługi wbudowanych w znaczniki zastąpiono delegowaniem zdarzeń; przetestowano z aktywnym CSP.
- Zawartość jest ujęta w `<main>` (axe: 0 naruszeń); domyślny poziom „Wysoki” jest jawnie udokumentowany (zapamiętywanie ostatniego poziomu wyjaśnia możliwy „Zrównoważony” po ponownym otwarciu).
- Wersja v2.0.2 w stopce.
