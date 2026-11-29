// Teste pe vectori de test cunoscuți (known-answer tests) pentru VaultCrypt. NU schimbă algoritmii și NU sunt un audit independent.
// Rulare: node tests/vectori.test.mjs      (VC_INDEX=cale/index.html pentru alt index.html)
// Ce acoperă:
//  1. primitivele platformei față de vectori publicați: SHA-256 (FIPS 180-4), PBKDF2-HMAC-SHA256 (RFC 7914 §11 și seria cunoscută
//     password/salt), AES-256-GCM (NIST/McGrew-Viega, cazul 16 cu AAD) — dacă aici pică, mediul de rulare e de vină, nu aplicația;
//  2. funcția deriveKey din aplicație: cheia ei dă exact aceleași octeți AES-GCM ca o implementare independentă (node:crypto) pe aceeași parolă/sare;
//  3. un container .vault „de aur” (octeți fixați în fișier, derivabili din specificația din README): aplicația îl deschide, iar SHA-256 al lui e cel fixat;
//  4. sigilarea din aplicație: SHA-256 al containerului (cel afișat ca „sumă de control”) = SHA-256 calculat independent;
//  5. indicatorul de forță a parolei (estimateBits / meterClass): vectori de caracterizare și proprietăți (monotonie, penalizări). Indicatorul e o
//     euristică, nu o garanție: nu cunoaște dicționare, deci „frază lungă” ≠ „sigură”.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(process.env.VC_INDEX || path.resolve(HERE, '../index.html'), 'utf8');
const c0 = html.indexOf('const MAGIC = '), c1 = html.indexOf('/* ---------- 6. UI state');
const m0 = html.indexOf('function estimateBits'), m1 = html.indexOf('function niceNum');
if (c0 < 0 || c1 < 0 || m0 < 0 || m1 < 0) throw new Error('blocurile de cod nu au fost găsite în index.html');
const api = new Function('window', 'crypto', 'const subtle = crypto.subtle;' + html.slice(c0, c1) + '\n' + html.slice(m0, m1) +
  '\nreturn {seal,unseal,deriveKey,toHex,estimateBits,meterClass};')({ crypto: globalThis.crypto }, globalThis.crypto);
let fail = 0, total = 0;
const ok = (name, cond, extra) => { total++; console.log((cond ? '  ok   ' : '  FAIL ') + name + (cond ? '' : '  ' + (extra || ''))); if (!cond) fail++; };
const hex = (b) => Buffer.from(b).toString('hex');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

/* ---- 1. primitive: vectori publicați ---- */
ok('SHA-256("abc") — FIPS 180-4', hex(await crypto.subtle.digest('SHA-256', Buffer.from('abc'))) === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
ok('SHA-256("") — FIPS 180-4', hex(await crypto.subtle.digest('SHA-256', Buffer.alloc(0))) === 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
ok('SHA-256 (mesaj de 448 de biți) — FIPS 180-4', sha(Buffer.from('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq')) === '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
const pb = (p, s, c, n) => hex(crypto.pbkdf2Sync(p, s, c, n, 'sha256'));
ok('PBKDF2-HMAC-SHA256 RFC 7914 §11: "passwd"/"salt", c=1, 64 octeți', pb('passwd', 'salt', 1, 64) === '55ac046e56e3089fec1691c22544b605f94185216dde0465e68b9d57c20dacbc49ca9cccf179b645991664b39d77ef317c71b845b1e30bd509112041d3a19783');
ok('PBKDF2-HMAC-SHA256 "password"/"salt", c=1', pb('password', 'salt', 1, 32) === '120fb6cffcf8b32c43e7225256c4f837a86548c92ccc35480805987cb70be17b');
ok('PBKDF2-HMAC-SHA256 "password"/"salt", c=2', pb('password', 'salt', 2, 32) === 'ae4d0c95af6b46d32d0adff928f06dd02a303f8ef3c251dfd6e2d85a95474c43');
ok('PBKDF2-HMAC-SHA256 "password"/"salt", c=4096', pb('password', 'salt', 4096, 32) === 'c5e478d59288c841aa530db6845c4c8d962893a001ce4e11a4963873aa98134a');
{ // AES-256-GCM, vectorul NIST/McGrew-Viega „Test Case 16” (cheie de 256 de biți, IV de 96 de biți, cu AAD)
  const key = Buffer.from('feffe9928665731c6d6a8f9467308308feffe9928665731c6d6a8f9467308308', 'hex'), iv = Buffer.from('cafebabefacedbaddecaf888', 'hex');
  const aad = Buffer.from('feedfacedeadbeeffeedfacedeadbeefabaddad2', 'hex');
  const pt = Buffer.from('d9313225f88406e5a55909c5aff5269a86a7a9531534f7da2e4c303d8a318a721c3c0c95956809532fcf0e2449a6b525b16aedf5aa0de657ba637b39', 'hex');
  const k = await crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt']);
  const out = Buffer.from(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad }, k, pt));
  ok('AES-256-GCM NIST test case 16: textul cifrat', hex(out.subarray(0, pt.length)) === '522dc1f099567d07f47f37a32a84427d643a8cdcbfe5c0c97598a2bd2555d1aa8cb08e48590dbb3da7b08b1056828838c5f61e6393ba7a0abcc9f662');
  ok('AES-256-GCM NIST test case 16: eticheta de autentificare', hex(out.subarray(pt.length)) === '76fc6ece0f4e1768cddf8853bb2d551b');
}

/* ---- 2. deriveKey din aplicație == implementare independentă ---- */
{
  const salt = Buffer.from('000102030405060708090a0b0c0d0e0f', 'hex'), iv = Buffer.from('a0a1a2a3a4a5a6a7a8a9aaab', 'hex'), pt = Buffer.from('vector de test VaultCrypt');
  for (const [pass, iter] of [['password', 1000], ['frază-cu-diacritice-ăîșț', 4096]]) {
    const k = await api.deriveKey(pass, salt, iter);
    const mine = Buffer.from(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, pt));
    const c = crypto.createCipheriv('aes-256-gcm', crypto.pbkdf2Sync(Buffer.from(pass, 'utf8'), salt, iter, 32, 'sha256'), iv); const ref = Buffer.concat([c.update(pt), c.final(), c.getAuthTag()]);
    ok('deriveKey(' + JSON.stringify(pass) + ', ' + iter + ' it.) dă aceiași octeți AES-GCM ca node:crypto', hex(mine) === hex(ref));
  }
}

/* ---- 3. container „de aur” ---- */
const GOLD_PASS = 'vaultcrypt-vector-1', GOLD_ITER = 1000;
const goldSalt = Buffer.from('000102030405060708090a0b0c0d0e0f', 'hex'), goldIv = Buffer.from('a0a1a2a3a4a5a6a7a8a9aaab', 'hex');
function mkGold() { // format v2 din README: antet de 39 de octeți = AAD; payload: nr. fișiere (u16), nume (u16+UTF-8), date (u32+octeți)
  const name = Buffer.from('a.txt'), data = Buffer.from('salut');
  const pl = Buffer.concat([Buffer.from([0, 1, 0, name.length]), name, Buffer.from([0, 0, 0, data.length]), data]);
  const h = Buffer.alloc(39); Buffer.from('VCRYPT').copy(h, 0); h[6] = 2; h.writeUInt32BE(GOLD_ITER, 7); goldSalt.copy(h, 11); goldIv.copy(h, 27);
  const c = crypto.createCipheriv('aes-256-gcm', crypto.pbkdf2Sync(GOLD_PASS, goldSalt, GOLD_ITER, 32, 'sha256'), goldIv); c.setAAD(h);
  return Buffer.concat([h, c.update(pl), c.final(), c.getAuthTag()]);
}
const GOLD_HEX = '56435259505402000003e8000102030405060708090a0b0c0d0e0fa0a1a2a3a4a5a6a7a8a9aaab95d7ed70c9ad11247e3dd81ba2dd28d28352149ffb53b16a95431f012c21677c9d10';
const gold = mkGold();
ok('container de aur: regenerat din specificație = octeții fixați în test', hex(gold) === GOLD_HEX, 'regenerat: ' + hex(gold));
{
  const r = await api.unseal(new Uint8Array(gold), GOLD_PASS);
  ok('container de aur: aplicația îl deschide (v2, 1 fișier „a.txt” = „salut”)', r.ver === 2 && r.entries.length === 1 && r.entries[0].name === 'a.txt' && Buffer.from(r.entries[0].data).toString() === 'salut');
  let code = 'OK'; try { await api.unseal(new Uint8Array(gold), GOLD_PASS + 'x'); } catch (e) { code = e.code; }
  ok('container de aur: parolă greșită => AUTH', code === 'AUTH');
  ok('container de aur: SHA-256 al containerului este cel fixat', sha(Buffer.from(GOLD_HEX, 'hex')) === 'bf1bb843750ed60fa02a1230276d5039a4fa42c17f1cea1c347cd68bbfcf7ac2');
}

/* ---- 4. suma de control afișată după sigilare = SHA-256 independent ---- */
{
  const c = await api.seal([{ name: 'x.txt', bytes: new TextEncoder().encode('conținut') }], 'parola-de-test-lunga-1', 1000);
  const mine = api.toHex(await crypto.subtle.digest('SHA-256', c));
  ok('SHA-256 al containerului sigilat (helperul aplicației) = node:crypto', mine === sha(Buffer.from(c)) && /^[0-9a-f]{64}$/.test(mine));
  const c2 = c.slice(); c2[c2.length - 1] ^= 1;
  ok('un singur bit schimbat în container => altă sumă de control', api.toHex(await crypto.subtle.digest('SHA-256', c2)) !== mine);
}

/* ---- 5. indicatorul de forță ---- */
{
  const B = api.estimateBits, K = (p) => api.meterClass(B(p)).k;
  ok('forță: parola goală = 0 biți', B('') === 0);
  ok('forță: „abcd” (secvență) = 13 biți, „foarte slabă”', B('abcd') === 13 && K('abcd') === 'ms_vweak', 'abcd=' + B('abcd'));
  ok('forță: „aaaaaaaa” (caracter repetat) e sub 28 de biți', B('aaaaaaaa') < 28, String(B('aaaaaaaa')));
  ok('forță: monotonă la lungime pentru aceleași clase de caractere', B('kqzvxjwm') < B('kqzvxjwmbtnrhdlp') && B('kqzvxjwmbtnrhdlp') < B('kqzvxjwmbtnrhdlpgsfy'));
  ok('forță: adăugarea unei clase de caractere crește estimarea', B('kqzvxjwmbtnr') < B('Kqzvxjwmbtn1') && B('Kqzvxjwmbtn1') < B('Kqzvxjwmbt1!'));
  ok('forță: un model de tastatură (qwer/asdf/1234) reduce estimarea', B('xx1234yyzzww') < B('xx1294yyzzww'));
  ok('forță: o frază de 5 cuvinte (≈ 30 de litere) depășește pragul „bun” (56 de biți)', B('corect-cal-baterie-capsa-nor') >= 56, String(B('corect-cal-baterie-capsa-nor')));
  ok('forță: pragurile 27/28, 39/40, 55/56, 71/72, 95/96 schimbă clasa', [[27, 'ms_vweak'], [28, 'ms_weak'], [39, 'ms_weak'], [40, 'ms_fair'], [55, 'ms_fair'], [56, 'ms_good'], [71, 'ms_good'], [72, 'ms_strong'], [95, 'ms_strong'], [96, 'ms_excellent']].every(([b, k]) => api.meterClass(b).k === k));
}

console.log('\n' + (fail ? fail + ' din ' + total + ' verificări au picat.' : 'Toate cele ' + total + ' verificări pe vectori au trecut.'));
process.exit(fail ? 1 : 0);
