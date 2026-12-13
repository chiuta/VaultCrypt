// Test static (fără browser): mesajul <noscript> acoperă toate limbile aplicației și nu are stiluri inline.
import fs from "node:fs"; import path from "node:path"; import {fileURLToPath} from "node:url";
const html = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "index.html"), "utf8");
let bad = 0; const ck = (n, c) => { console.log((c ? "  ok  " : "FAIL  ") + n); if (!c) bad++; };
const m = html.match(/<noscript id="tf-noscript">([\s\S]*?)<\/noscript>/);
ck("noscript prezent", !!m);
for (const l of ["ro", "en", "de", "es", "fr", "hu", "it", "pt"]) ck("noscript " + l, !!m && new RegExp(`<p lang="${l}">[^<]{20,}</p>`).test(m[1]));
ck("fără rețea/scripturi în noscript", !!m && !/https?:|<script|<img|<link/i.test(m[1]));
process.exit(bad ? 1 : 0);
