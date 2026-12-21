# VaultCrypt

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · **Türkçe** · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

**Sürüm:** 3.2.3 · **Son güncelleme:** 22 Kasım 2026

**Durum:** deneysel · **Çevrimdışı:** tam

Arayüz dilleri: **Română, English, Français, Italiano, Español, Português (PT), Deutsch, Magyar**

**Canlı / demo:** https://chiuta.github.io/VaultCrypt/

![VaultCrypt — ekran görüntüsü](screenshot.en.png)

Dosyaların ve metinlerin tarayıcı içinde şifrelenmesi/çözülmesi, tek bir `index.html` içinde (8 dil); ayrıca bir parola oluşturucu ve sağlama toplamları.

## Nasıl çalışır (koddan)
- Anahtar, paroladan PBKDF2-HMAC-SHA-256 ile türetilir (600.000 / 1.000.000 yineleme; varsayılan "Yüksek" = 600.000; mühürleme sırasında kullanılan son seviye `localStorage` içinde, `vaultcrypt.sec` anahtarıyla yerel olarak hatırlanır), rastgele 16 baytlık tuz.
- AES-256-GCM şifreleme (Web Crypto), rastgele 12 baytlık IV ile; kapsayıcı başlığı (39 bayt) ek veri olarak doğrulanır.
- `.vault` biçimi (sihirli değer `VCRYPT`, sürüm 1/2 ve isteğe bağlı Argon2id seviyeleri için 3) veya mesajlar için metin biçiminde "zırhlı" (armored) bir blok.
- Üretilen parolalar `crypto.getRandomValues` kullanır. Sağlama toplamları: SHA-256/384/512 ve SHA-1 (SHA-1 zayıftır; yalnızca dosya bütünlüğünü doğrulamak için kullanın, güvenlik için değil).

## Kriptografik ayrıntılar ve dosya biçimi (koddan okunmuştur, 3.1.0)

> **Bağımsız olarak denetlenmemiştir.** Aşağıdaki şema, mevcut kodun uyguladığı haliyle tam olarak belgelenmiştir. Bu bir açıklamadır, güvenlik garantisi değildir ve dışarıdan bir kriptograf tarafından incelenmemiştir.

> **Bir yapay zekânın kod incelemesi, denetim değil.** Claude (yapay zekâ) tarafından istek üzerine bir kriptografik kod incelemesi yapıldı: tehdit modeli, nelerin kontrol edildiği, önem derecesine göre bulgular, nelerin doğrulanamadığı ve sınırlar için bkz. [`docs/REVIZUIRE-CRIPTO.md`](docs/REVIZUIRE-CRIPTO.md) (Rumence, başında İngilizce bir özetle). Bu **bağımsız bir denetim değildir**, bir denetimin yerini tutmaz ve uygulamayı güvenli ilan etmez. 3.1.1, bu incelemede bulunan üç küçük kusuru dosya biçimini değiştirmeden düzeltir.

**Anahtar türetme (KDF)**
- Varsayılan algoritma: HMAC-SHA-256 ile **PBKDF2** (Web Crypto `deriveKey`); v1/v2 kapsayıcıları değişmemiştir. 3.1.0'dan beri **isteğe bağlı bir Argon2id** seviyesi de vardır (aşağıya bakın); scrypt kullanılmaz.
- Yinelemeler: **600.000** ("Yüksek", varsayılan) veya **1.000.000** ("Paranoyak"). Sayı kapsayıcı başlığında saklanır; açarken 1 ile 10.000.000 arasındaki değerler kabul edilir (özel hazırlanmış bir başlığın tarayıcıyı dondurmasını önlemek için bunun dışındaki her şey reddedilir). Eski kapsayıcılar daha düşük sayılar taşıyabilir (ör. 310.000) ve yine de açılır.
- Tuz: 16 rastgele bayt (`crypto.getRandomValues`), her kapsayıcı için yeni.
- Parola ibaresi: metnin yazıldığı haliyle tam olarak UTF-8 baytları, **Unicode normalleştirmesi olmadan** (ayrı bir özellik olan `.fff.json` yedeği NFC'ye normalleştirir). En az 4 karakter; 12'nin altında uygulama uyarır ve açık bir "Yine de mühürle" onayı ister.
- Türetilen anahtar: AES-256, dışa aktarılamaz.

**Şifreleme**
- **AES-256-GCM** (Web Crypto), rastgele 12 baytlık IV, 128 bitlik kimlik doğrulama etiketi (Web Crypto varsayılanı; kod `tagLength` ayarlamaz).
- Ek doğrulanmış veri (AAD): şifresiz 39 baytlık başlığın tamamı; bu nedenle yineleme sayısını, tuzu veya IV'yi değiştirmek şifre çözmeyi başarısız kılar.
- Yanlış bir parola ibaresi ile hasarlı veya kurcalanmış bir dosya aynı GCM hatasını verir; uygulama ikisini birbirinden ayırt edemez.

**`.vault` kapsayıcı düzeni (sürüm 2; zırhlı metin bloğu için aynı baytlar kullanılır)**

| Baytlar | İçerik |
|---|---|
| 0-5 | sihirli değer `VCRYPT` (`56 43 52 59 50 54`) |
| 6 | sürüm (`2`; sürüm `1` kapsayıcıları hâlâ okunur) |
| 7-10 | PBKDF2 yinelemeleri, işaretsiz 32 bit big-endian |
| 11-26 | tuz, 16 bayt |
| 27-38 | IV, 12 bayt |
| 39+ | AES-GCM şifreli metni ve ardından 16 baytlık etiket |

Şifrelemeden önceki düz metin (v2): `file count` (uint16 BE), ardından her dosya için `name length` (uint16 BE), `name` (UTF-8), `data length` (uint32 BE), `data`. Biçimdeki sınırlar: 65.535 dosya, ad başına 65.535 bayt, dosya başına 4 GiB'ın altı; uygulamanın kendisi işlem başına yaklaşık 400 MB'ta durur. Sürüm 1: tek dosya, `name length` (uint16 BE) + `name` + veri. Metin mesajında tek girdinin adı boştur.

**Zırhlı metin bloğu**: `-----BEGIN VAULTCRYPT MESSAGE-----`, 64 karakterde satır kaydırılmış Base64 kapsayıcı, `-----END VAULTCRYPT MESSAGE-----`.

**Kapsayıcının gizlemedikleri**: boyutu (şifreli metin uzunluğu düz metin uzunluğunu ele verir; dolgu yoktur), yineleme sayısı ve bunun bir VaultCrypt kapsayıcısı olduğu gerçeği (sihirli baytlar). Dosya adları ve dosya sayısı şifrelenmiş kısmın içindedir. Sıkıştırma, anahtar dosyası ve kurtarma yoktur.

**Kurtarma payları (Shamir, "Shares" sekmesi)**: yalnızca parola ibaresini (veya 1024 bayta kadar başka bir kısa sırrı) böler, kapsayıcı biçimini değiştirmez. AES polinomu 0x11B ile GF(2^8) üzerinde Shamir (k, n), `crypto.getRandomValues` ile üretilen taze rastgele katsayılar, n en çok 16, x = 1..n. Sır 64 baytın katına tamamlanır ve 4 baytlık bir denetim etiketi (`"VCS1"` ile tamamlanmış kısmın SHA-256'sı) onunla birlikte paylaşılır. Pay metni: `VCS1:` + Base32 grupları (QR kodu olarak da), yalnızca yazım hatalarını saptayan bir CRC ile. Paylar **şifreli değildir**: bunlardan k tanesine sahip olan herkes sırrı yeniden oluşturabilir.

**Uygulama verilerinin şifreli yedeği (`.fff.json`, fff-kit)**: 600.000 yinelemeli PBKDF2-HMAC-SHA-256 (içe aktarmada kabul edilen: 100.000 ile 5.000.000), 16 baytlık tuz, 12 baytlık IV ile AES-256-GCM, AAD `fff-bundle-enc|1|<app slug>`, NFC'ye normalleştirilmiş parola ibaresi, en az 12 karakter. JSON zarfı: `format`, `schema`, `app`, `kdf`, `iter`, `salt`, `iv`, `ct` (Base64).

**İsteğe bağlı Argon2id (3.1.0, yeni `.vault` sürüm 3)**
- "Güvenlik düzeyi" içinde seçilir: *Argon2id - 64 MiB, 3 geçiş* veya *256 MiB, 3 geçiş* (paralellik 1). Argon2id bellek-yoğundur, bu nedenle daha yavaştır ve RAM gerektirir; JavaScript'te çalışır (kum havuzumuzda ölçülen: 64 MiB için Node'da yaklaşık 3 sn, başsız (headless) Chromium'da yaklaşık 10 sn; gerçek telefonlar sınanmadı ve daha yavaş olabilir, 256 MiB düşük bellekli cihazlarda başarısız olabilir).
- Anahtar = UTF-8 parola ibaresi ve 16 baytlık tuzun Argon2id'si (RFC 9106, sürüm 0x13, gizli/ilişkili veri yok), 32 baytlık çıktı, doğrudan AES-256-GCM anahtarı olarak kullanılır. Varsayılan PBKDF2 olarak kalır.
- **Sürüm 3 başlığı = 44 bayt**: 0-38. baytlar sürüm 2'deki gibidir, ancak 6. bayt = `3` ve 7-10. baytlar = geçiş sayısı *t*; 39-42. baytlar = KiB cinsinden bellek (uint32 BE); 43. bayt = paralellik *p*. AAD = 44 baytlık başlığın tamamı; şifreli metin + 16 baytlık etiket 44. baytta başlar. Açarken sınırlar herhangi bir türetmeden önce uygulanır: *t* 1-20, *p* 1-16, bellek 8p KiB ile 1 GiB arası (özel hazırlanmış bir başlık daha fazlasını isteyemez).
- Uyumluluk: v1/v2 (PBKDF2) kapsayıcıları hâlâ açılır ve PBKDF2 seviyeleri tarafından hâlâ üretilir; **uygulamanın eski kopyaları v3'ü açamaz** (bilinmeyen sürümü reddederler).
- Uygulama: aynı dosyada kendi kompakt Argon2id + BLAKE2b'miz (kütüphane yok). `tests/argon2.test.mjs` ile doğrulanmıştır: resmî RFC 9106 test vektörleri (Argon2d, Argon2i, Argon2id), Node'un uygulamasına ve RFC 7693 örneğine karşı BLAKE2b, p = 1 ve 2 için argon2-cffi referans uygulaması (Python, kuruluysa), `node:crypto` ile bağımsız olarak oluşturulmuş bir v1/v2 kapsayıcısının hâlâ açılması, bağımsız olarak oluşturulmuş bir v3 kapsayıcısının (anahtar argon2-cffi'den, AES-GCM `node:crypto`'dan) açılması ve kurcalanmış/saçma başlıkların reddedilmesi. **Bu bir test sonucudur, denetim değildir**: uygulama hâlâ bağımsız olarak incelenmemiştir ve yan kanallar için sınanmamıştır (JavaScript sabit zamanlılık garantisi vermez).

**Planlanan / yapılmayan**: bağımsız bir güvenlik denetimi (dışarıdan bir uzman gerekir). Argon2id bir seçenek olarak uygulanmıştır (3.1.0); varsayılan değildir.

## Uyarılar
- **Bağımsız olarak denetlenmemiştir.** Tek bir yazar tarafından yazılmış kod, harici güvenlik denetimi yok; kritik veriler için tek koruma olarak kullanmayın.
- **Kaybedilen parola = kaybedilen veri.** Kurtarma yoktur. Yedek alın ve parolayı güvenli bir yerde saklayın.
- Parola, oturum boyunca tarayıcının belleğinde kalır; ele geçirilmiş bir cihaz (kötü amaçlı yazılım, uzantılar) korumayı geçersiz kılar.

## Veriler ve gizlilik
Ağ isteği yoktur: sayfada `connect-src 'self'` içeren bir CSP vardır ve `fetch`/`XMLHttpRequest`/`sendBeacon` kodda engellenmiştir (sayfadaki "Privacy audit" günlüğü). Telemetri yok, harici yazı tipi veya betik yok. Projenin kendi testlerinde kontrol edildi (bağımsız denetim değildir): yüklemede 0 harici istek. Tek harici bağlantılar altbilgide ve "Hakkında" penceresindedir (yalnızca tıklandığında açılırlar).

## Sınırlamalar
Dosyalar belleğe bütünüyle okunur (şifreleme sırasında birkaç kez): işlem başına pratik sınır 400 MB (denendi: 380 MB sorunsuz, ≈860 MB sekmeyi dondurur). Daha büyük dosyalar için bir masaüstü aracı kullanın.

CSP artık betikler için `'unsafe-inline'` izni vermez: sayfanın tek betiği CSP meta etiketindeki bir SHA-256 özetiyle yetkilendirilir (betikte herhangi bir değişiklikten sonra özetin yeniden hesaplanması gerekir) ve satır içi işleyiciler olay delegasyonuyla değiştirilmiştir. Satır içi stiller hâlâ izinlidir. Büyük dosyalar tümüyle bellekte işlenir.

## Lisans
`index.html` başlığına göre MIT; bkz. `LICENSE`.

İç kontrol (bağımsız denetim değildir): 2026-10-10

## Geçmiş / Değişiklik günlüğü

### 3.1.1 — 2026-10-28
- Claude (yapay zekâ) tarafından istek üzerine yapılan kriptografik kod incelemesi - **bağımsız bir denetim değildir**: rapor `docs/REVIZUIRE-CRIPTO.md` içindedir. Düzeltmeler (dosya biçimi değişmedi, 3.0.1/3.1.0 dosyaları hâlâ açılır): çözülmüş yükün sıkı sınır denetimi; Ctrl+Enter artık çakışan anahtar türetmeleri başlatmaz; onaylanmış zayıf bir parola ibaresi artık genel bir değişkende tutulmaz. Yeni testler `tests/cripto.test.mjs`, `tests/cripto-ui.mjs`.

### 2.2.5 — 2026-10-22
- fff-kit 1.1.4: dokunma hedefleri ve en küçük metin boyutu; dokunma hedefleri/metin düzeltildi

### 2.2.4 — 2026-10-22
- fff-kit 1.1.2: PBKDF2 600.000 yineleme, tıklama gaspına (clickjacking) karşı koruma.

### 2.2.3 — 2026-10-22
- Güvenlik: 12 karakterden kısa parola ibareleri artık sessizce kabul edilmez: uygulama bir uyarı gösterir (8 dile çevrilmiş) ve açık bir "Yine de mühürle" onayı ister. Mutlak asgari 4 karakter olarak kalır.

### 2.2.2 — 2026-10-22
- dil seçicinin erişilebilirlik etiketi ve "Hakkında" bölümündeki "ek doğrulanmış veri" (AAD) terimi artık tüm dillere çevrilmiştir.

### 2.2.1 — 2026-10-22
- Başlık, meta etiketleri, altbilgideki güvenlik uyarısı ve aria-label'lar artık arayüz diline uyar; fff-kit panel açıklaması yerelleştirilmiştir.

### 2.1.0 — 2026-10-14
- Veri yedekleme ve etiketleme (fff-kit).

### 12 Ekim 2026 (v2.0.4)
- 2.0.4 — 2026-10-12: sürüm ve son güncelleme tarihi uygulamada gösterilir

### 11 Ekim 2026 (v2.0.3)
- Büyük dosyalar: gerçekten denendi (Chromium, çevrimdışı) — 120 MB ve 380 MB aynı şekilde mühürlenir ve açılır (310.000 yinelemede her biri ≈5 sn), ancak ≈860 MB'ta sekme indirme sırasında donar. Bu nedenle 150 MB'tan itibaren işlem sırasında bir "büyük veri" notu görünür ve 400 MB'ın üzerinde uygulama (sekmeyi dondurmak yerine) açık bir iletiyle reddeder; bellek hataları kendi iletisine sahiptir, 6 dilin hepsinde. Sınır mührü açmaya da uygulanır.
- Altbilgide v2.0.3 sürümü.

### 11 Ekim 2026 (v2.0.2)
- Onay alanının altında canlı "parolalar eşleşiyor / henüz eşleşmiyor" göstergesi (`role=status`) ve parola alanlarında Caps Lock uyarısı, 6 dilin hepsinde; eylem için Ctrl/Cmd+Enter zaten vardı. CSP etkinken çevrimdışı denendi: 0 hata, axe 0.

### 11 Ekim 2026 (v2.0.1)
- Değiştirilmiş/kesilmiş bir zırhlı blok (geçersiz base64, ancak işaretler mevcut) artık "geçerli zırhlı blok bulunamadı" yerine ayrı bir bütünlük iletisi ("hasarlı veya eksik") gösterir, 6 dilin hepsinde; base64'ü geçerli bırakan bir değişiklik hâlâ "yanlış parola veya kurcalanmış kapsayıcı" verir.
- CSP: `script-src` içinden `'unsafe-inline'` kaldırıldı (tek betik için SHA-256 özeti); 26 satır içi işleyici olay delegasyonuyla değiştirildi; CSP etkinken denendi.
- İçerik `<main>` içine alındı (axe: 0 ihlal); varsayılan "Yüksek" seviye açıkça belgelendi (son seviyenin hatırlanması, yeniden açıldığında olası bir "Dengeli"yi açıklar).
- Altbilgide v2.0.2 sürümü.
