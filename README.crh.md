# VaultCrypt

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · **Qırımtatarca** · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

**Versiya:** 3.2.3 · **Soñki yañartma:** 22 noyabr 2026

**Vaziyet:** tecribe · **Oflayn:** tam

Interfeys tilleri: **Română, English, Français, Italiano, Español, Português (PT), Deutsch, Magyar**

**Canlı / demo:** https://chiuta.github.io/VaultCrypt/

![VaultCrypt — ekran körünişi](screenshot.en.png)

Dosyalarnıñ ve metinlerniñ brauzer içinde şifrelenmesi/çözülmesi, bir `index.html` içinde (8 til), ve de parol yaratıcısı ile kontrol cemleri.

## Nasıl çalışa (kodtan)
- Açar paroldan PBKDF2-HMAC-SHA-256 ile çıkarıla (600 000 / 1 000 000 tekrarlama; ög'ayrılğan "Yüksek" = 600 000; mühürlegende qullanılğan soñki seviye `localStorage` içinde, `vaultcrypt.sec` açarı ile yerli olaraq hatırlana), tesadüfiy 16 baytlıq tuz.
- AES-256-GCM şifreleme (Web Crypto), tesadüfiy 12 baytlıq IV ile; qonteyner başlığı (39 bayt) qoşma malümat olaraq tasdıqlana.
- `.vault` formatı (sihirli deger `VCRYPT`, versiya 1/2 ve ihtiyariy Argon2id seviyeleri içün 3) yaki mesajlar içün metin şeklinde "zırhlı" (armored) blok.
- Yaratılğan parollar `crypto.getRandomValues` qullana. Kontrol cemleri: SHA-256/384/512 ve SHA-1 (SHA-1 zayıf; onı yalıñız dosya bütünligini tekşermek içün qullanıñız, emniyet içün degil).

## Kriptografik teferruatlar ve dosya formatı (kodtan oqulğan, 3.1.0)

> **Musteqil olaraq tekşerilmegen.** Aşağıdaki sxema cari kodnıñ tatbiq etkeni kibi tam olaraq vesiqalandı. Bu bir tasvirdir, emniyet kefaleti degil ve onı hariciy kriptograf közden keçirmedi.

> **Yapay zekâ tarafından kod közden keçirmesi, tekşeriv degil.** Kriptografik kod közden keçirmesi Claude (yapay zekâ) tarafından rica üzerine yapıldı: tehdit modeli, ne tekşerilgeni, ağırlıq derecesine köre bulgular, neniñ tasdıqlanamağanı ve sıñırlar içün bakıñız [`docs/REVIZUIRE-CRIPTO.md`](docs/REVIZUIRE-CRIPTO.md) (romen tilinde, başında inglis tilinde hulâsa ile). Bu **musteqil tekşeriv degil**, onıñ yerini tutmay ve ilâvenin emniyetli olğanını bildirmey. 3.1.1 bu közden keçirmede tapılğan üç küçük kusurnı dosya formatını deñiştirmesten tüzete.

**Açar çıqarma (KDF)**
- Ög'ayrılğan algoritm: HMAC-SHA-256 ile **PBKDF2** (Web Crypto `deriveKey`); v1/v2 qonteynerleri deñişmegen. 3.1.0'dan berli **ihtiyariy Argon2id** seviyesi de bar (aşağığa bakıñız); scrypt qullanılmay.
- Tekrarlamalar: **600 000** ("Yüksek", ög'ayrılğan) yaki **1 000 000** ("Paranoyik"). Sayı qonteyner başlığında saqlana; açqanda 1'den 10 000 000'ğa qadar degerler qabul etile (bundan ğayrı her şey red etile, ayarlanğan başlıq brauzerni toñdırmasın dep). Eski qonteynerler daa az sayılar taşıyalar (meselâ 310 000) ve yine de açılalar.
- Tuz: 16 tesadüfiy bayt (`crypto.getRandomValues`), er qonteyner içün yañı.
- Parol cümlesi: metinniñ yazılğanı kibi tam UTF-8 baytları, **Unicode normallaştırması olmadan** (ayrı bir imkân olğan `.fff.json` yedegi NFC'ge normallaştıra). Eñ az 4 işaret; 12'den az olsa, ilâve haberdar ete ve açıq "Yine de mühürle" tasdığını soray.
- Çıqarılğan açar: AES-256, çıqarılamaz.

**Şifreleme**
- **AES-256-GCM** (Web Crypto), tesadüfiy 12 baytlıq IV, 128 bitlik tasdıqlama etiketi (Web Crypto ög'ayrılğanı; kod `tagLength` belgilemey).
- Qoşma tasdıqlanğan malümat (AAD): şifresiz 39 baytlıq başlıqnıñ tamamı, şuña köre tekrarlama sayısını, tuznı yaki IV'ni deñiştirmek şifre çözmeni muvafaqiyetsiz yapa.
- Yañlış parol cümlesi ve zarar körgen yaki deñiştirilgen dosya bir kibi GCM hatasını bere; ilâve olarnı bir-birinden ayırıp bilmey.

**`.vault` qonteyner tertibi (versiya 2; zırhlı metin bloğı içün aynı baytlar qullanıla)**

| Baytlar | Mündericesi |
|---|---|
| 0-5 | sihirli deger `VCRYPT` (`56 43 52 59 50 54`) |
| 6 | versiya (`2`; versiya `1` qonteynerleri ele de oqulalar) |
| 7-10 | PBKDF2 tekrarlamaları, işaretsiz 32 bit big-endian |
| 11-26 | tuz, 16 bayt |
| 27-38 | IV, 12 bayt |
| 39+ | AES-GCM şifreli metni ve onıñ ardından 16 baytlıq etiket |

Şifrelemeden evelki açıq metin (v2): `file count` (uint16 BE), soñra er dosya içün `name length` (uint16 BE), `name` (UTF-8), `data length` (uint32 BE), `data`. Format sıñırları: 65 535 dosya, ad başına 65 535 bayt, dosya başına 4 GiB'dan az; ilâvenin özü operatsiya başına taqriben 400 MB'ta toqtay. Versiya 1: bir dosya, `name length` (uint16 BE) + `name` + malümat. Metin mesajı içün yalğız yazınıñ adı boştır.

**Zırhlı metin bloğı**: `-----BEGIN VAULTCRYPT MESSAGE-----`, 64 işaretten satır bölünğen Base64 qonteyner, `-----END VAULTCRYPT MESSAGE-----`.

**Qonteynerniñ gizlemegenleri**: büyükligi (şifreli metin uzunlığı açıq metin uzunlığını köstere; toldurma yoq), tekrarlama sayısı ve onıñ VaultCrypt qonteyneri olğanı (sihirli baytlar). Dosya adları ve dosya sayısı şifrelengen qısım içindedir. Sıqıştırma, açar dosyası ve qurtarma yoq.

**Qurtarma payları (Shamir, "Shares" sekmesi)**: yalıñız parol cümlesini (yaki 1024 baytqa qadar başqa qısqa sırnı) böle, qonteyner formatını deñiştirmey. AES polinomı 0x11B ile GF(2^8) üzerinde Shamir (k, n), `crypto.getRandomValues` ile yañı tesadüfiy koeffitsiyentler, n 16'ğa qadar, x = 1..n. Sır 64 baytnıñ qatına toldurıla ve 4 baytlıq kontrol etiketi (`"VCS1"` ile toldurılğan qısımnıñ SHA-256'sı) onıñ ile bile paylaşıla. Pay metni: `VCS1:` + Base32 toparları (QR kod olaraq da), yalıñız yazım hatalarını añlağan CRC ile. Paylar **şifrelenmegen**: olarnıñ k tanesine saip olğan er kes sırnı tiklep bile.

**İlâve malümatınıñ şifreli yedegi (`.fff.json`, fff-kit)**: 600 000 tekrarlamalı PBKDF2-HMAC-SHA-256 (içeri aktarmada qabul etilgen: 100 000'den 5 000 000'ğa qadar), 16 baytlıq tuz, 12 baytlıq IV ile AES-256-GCM, AAD `fff-bundle-enc|1|<app slug>`, NFC'ge normallaştırılğan parol cümlesi, eñ az 12 işaret. JSON zarfı: `format`, `schema`, `app`, `kdf`, `iter`, `salt`, `iv`, `ct` (Base64).

**İhtiyariy Argon2id (3.1.0, yañı `.vault` versiya 3)**
- "Emniyet seviyesi" içinde saylana: *Argon2id - 64 MiB, 3 keçiş* yaki *256 MiB, 3 keçiş* (paralellik 1). Argon2id hafıza talap ete, onıñ içün daa yavaştır ve RAM talap ete; JavaScript'te çalışa (sandbox'ımızda ölçülgen: 64 MiB içün Node'da taqriben 3 san., headless Chromium'da taqriben 10 san.; aqiqiy telefonlar sınalmadı ve daa yavaş ola bilirler, 256 MiB az hafızalı cihazlarda muvafaqiyetsiz ola bile).
- Açar = UTF-8 parol cümlesiniñ ve 16 baytlıq tuznıñ Argon2id'i (RFC 9106, versiya 0x13, sır/munasebetli malümat yoq), 32 baytlıq çıqtı, doğrudan AES-256-GCM açarı olaraq qullanıla. Ög'ayrılğanı PBKDF2 olıp qala.
- **Versiya 3 başlığı = 44 bayt**: 0-38 baytlar versiya 2'degi kibi, amma 6-ncı bayt = `3` ve 7-10 baytlar = keçiş sayısı *t*; 39-42 baytlar = KiB ile hafıza (uint32 BE); 43-nci bayt = paralellik *p*. AAD = 44 baytlıq başlıqnıñ tamamı; şifreli metin + 16 baytlıq etiket 44-nci baytta başlana. Açqanda sıñırlar er bir çıqarmadan evel tekşerile: *t* 1-20, *p* 1-16, hafıza 8p KiB'dan 1 GiB'ğa qadar (ayarlanğan başlıq daa kóp talap ete bilmey).
- Uyuşıqlıq: v1/v2 (PBKDF2) qonteynerleri ele de açıla ve PBKDF2 seviyeleri tarafından ele de yaratıla; **ilâvenin eski nushaları v3'ni aça bilmeyler** (malümsız versiyanı red etelerler).
- Tatbiq: şu dosya içinde öz ixcam Argon2id + BLAKE2b'imiz (kitaphane yoq). `tests/argon2.test.mjs` ile tasdıqlandı: resmiy RFC 9106 sınav vektorları (Argon2d, Argon2i, Argon2id), Node tatbiqına ve RFC 7693 misalına qarşı BLAKE2b, p = 1 ve 2 içün argon2-cffi esas tatbiqı (Python, qurulğan olsa), `node:crypto` ile musteqil yaratılğan v1/v2 qonteyneriniñ ele de açılması, musteqil yaratılğan v3 qonteyneriniñ (açar argon2-cffi'den, AES-GCM `node:crypto`'dan) açılması ve deñiştirilgen/mänasız başlıqlarnıñ red etilmesi. **Bu bir sınav neticesidir, tekşeriv degil**: tatbiq ele de musteqil közden keçirilmedi ve yan kanallar içün sınalmadı (JavaScript sabit vaqıt kefaletini bermey).

**Planlanğan / yapılmağan**: musteqil emniyet tekşerivi (hariciy mutaassıs kerek). Argon2id ihtiyar olaraq tatbiq etildi (3.1.0); ög'ayrılğanı degil.

## Tenbiler
- **Musteqil olaraq tekşerilmegen.** Bir müellif tarafından yazılğan kod, hariciy emniyet tekşerivi yoq; onı kritik malümat içün yalğız qorçalav olaraq qullanmañız.
- **Yoğaltılğan parol = yoğaltılğan malümat.** Qurtarma yoq. Yedek alıñız ve parolni emniyetli yerde saqlañız.
- Parol sesiya devamında brauzer hafızasında qala; zararlanğan cihaz (zararlı programma, kenişletmeler) qorçalavnı keçersiz yapa.

## Malümat ve mahremiyet
Tarmaq soraları yoq: sayfada `connect-src 'self'` ile CSP bar ve `fetch`/`XMLHttpRequest`/`sendBeacon` kodta bloklanğan (sayfadaki "Privacy audit" jurnalı). Telemetriya yoq, hariciy şriftler yaki skriptler yoq. Proyektniñ öz sınavlarında tekşerildi (musteqil tekşeriv degil): yüklengende 0 hariciy sora. Yalğız hariciy bağlantılar altbilgide ve "Aqqında" penceresinde (olar yalıñız basqanda açıla).

## Sıñırlamalar
Dosyalar hafızağa tamamen oqula (şifrelegende bir qaç kere): er operatsiya içün amaliy sıñır 400 MB (sınaldı: 380 MB yahşı, ≈860 MB sekmeni toñdıra). Daa büyük dosyalar içün masaüstü aletini qullanıñız.

CSP artıq skriptler içün `'unsafe-inline'`ge izin bermey: sayfanıñ yalğız skripti CSP meta etiketindeki SHA-256 hash ile vekâletlendirile (skriptte er bir deñişiklikten soñ hash yañıdan esaplanmalı) ve satır içi işleyiciler vaqia delegatsiyası ile deñiştirildi. Satır içi stiller ele de izinlidir. Büyük dosyalar tamamen hafızada işlene.

## Lisenziya
`index.html` başlığına köre MIT; bakıñız `LICENSE`.

İç tekşeriv (musteqil tekşeriv degil): 2026-10-10

## Tarih / Deñişiklikler jurnalı

### 3.1.1 — 2026-10-28
- Claude (yapay zekâ) tarafından rica üzerine kriptografik kod közden keçirmesi - **musteqil tekşeriv degil**: hesabat `docs/REVIZUIRE-CRIPTO.md` içinde. Tüzetmeler (dosya formatı deñişmedi, 3.0.1/3.1.0 dosyaları ele de açıla): şifresi çözülgen yükniñ qatı sıñır tekşerivi; Ctrl+Enter artıq üst-üste kelgen açar çıqarmalarını başlatmay; tasdıqlanğan zayıf parol cümlesi artıq umumiy deñişkende saqlanmay. Yañı sınavlar `tests/cripto.test.mjs`, `tests/cripto-ui.mjs`.

### 2.2.5 — 2026-10-22
- fff-kit 1.1.4: tuşuv ğayeleri ve eñ küçük metin büyükligi; tuşuv ğayeleri/metin tüzetildi

### 2.2.4 — 2026-10-22
- fff-kit 1.1.2: PBKDF2 600 000 tekrarlama, clickjacking'ge qarşı qorçalav.

### 2.2.3 — 2026-10-22
- Emniyet: 12 işaretten qısqa parol cümleleri artıq sessiz qabul etilmey: ilâve tenbi köstere (8 tilge tercime etilgen) ve açıq "Yine de mühürle" tasdığını talap ete. Mutleq eñ az 4 işaret olıp qala.

### 2.2.2 — 2026-10-22
- til saylavcısınıñ erişilebilirlik etiketi ve "Aqqında" bölükindeki "qoşma tasdıqlanğan malümat" (AAD) terminı endi bütün tillerge tercime etildi.

### 2.2.1 — 2026-10-22
- Serlevha, meta etiketler, altbilgidegi emniyet tenbisi ve aria-label'lar endi interfeys tiline uyalar; fff-kit panel tasviri yerlileştirildi.

### 2.1.0 — 2026-10-14
- Malümat yedeklemesi ve etiketleme (fff-kit).

### 12 oktyabr 2026 (v2.0.4)
- 2.0.4 — 2026-10-12: versiya ve soñki yañartma tarihi ilâvede kösterile

### 11 oktyabr 2026 (v2.0.3)
- Büyük dosyalar: aqiqaten sınaldı (Chromium, oflayn) — 120 MB ve 380 MB bir kibi mühürlene ve açıla (310 000 tekrarlamada er biri ≈5 san.), amma ≈860 MB'ta sekme yüklegende toña. Şuña köre 150 MB'tan başlap operatsiya vaqtında "büyük malümat" notası çıqa ve 400 MB'tan ziyade ilâve (sekmeni toñdırmaq yerine) añlaşıqlı mesaj ile red ete; hafıza hataları öz mesajına saip, 6 tilniñ ekisinde de. Sıñır mührüni açmağa da tatbiq etile.
- Altbilgide v2.0.3 versiyası.

### 11 oktyabr 2026 (v2.0.2)
- Tasdıqlama saasınıñ altında canlı "parollar bir keler / alâ bir kelmeyler" köstericisi (`role=status`) ve parol saaları içün Caps Lock tenbisi, 6 tilniñ ekisinde de; areket içün Ctrl/Cmd+Enter evelden bar edi. CSP faal olğanda oflayn sınaldı: 0 hata, axe 0.

### 11 oktyabr 2026 (v2.0.1)
- Deñiştirilgen/kesilgen zırhlı blok (yaramaz base64, amma işaretler bar) endi "yaramlı zırhlı blok tapılmadı" yerine ayrı bütünlik mesajını ("zarar körgen yaki tamam degil") köstere, 6 tilniñ ekisinde de; base64'nı yaramlı qaldırğan deñişiklik ele de "yañlış parol yaki deñiştirilgen qonteyner" bere.
- CSP: `script-src`ten `'unsafe-inline'` çıqarıldı (yalğız skript içün SHA-256 hash); 26 satır içi işleyici vaqia delegatsiyası ile deñiştirildi; CSP faal olğanda sınaldı.
- Münderice `<main>` içine alındı (axe: 0 qayd); ög'ayrılğan "Yüksek" seviye açıq vesiqalandı (soñki seviyeniñ hatırlanması, qayta açqanda mümkün "Dengeli"ni añlata).
- Altbilgide v2.0.2 versiyası.
