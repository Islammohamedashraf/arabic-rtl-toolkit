# arabic-rtl-toolkit 🖋️

**أدوات صغيرة بلا تبعيات لتطبيقات المستندات العربية** — Zero-dependency JavaScript helpers for Arabic document apps: bidi-safe numbers, Arabic count grammar, digit conversion, searchable-PDF text-layer ordering, and RTL HTML auditing.

وُلدت هذه المكتبة من عيوب حقيقية في تطبيقات مسح ومستندات عربية: أبعاد تنقلب بصريًا داخل الجمل العربية، و«12 نقاط» بدل «12 نقطة»، وطبقة بحث PDF تُستخرج معكوسة بالكامل. كل دالة هنا تُصلح عيبًا مقاسًا، ولها اختبار.

Born from real defects in Arabic scanner/document apps: dimensions flipping visually inside Arabic sentences, wrong Arabic plural grammar, and searchable-PDF layers extracting fully reversed. Every function fixes a measured defect and ships with a test.

## Install
```bash
npm install arabic-rtl-toolkit
```
Or copy `src/index.js` — it has **zero dependencies** and works in browsers, WebViews, Node ≥ 18, and workers.

## Usage
```js
import { isolateNumbers, arabicCount, toArabicIndic, pdfLayerRuns, auditRtl } from 'arabic-rtl-toolkit';

isolateNumbers('الأبعاد 1701×1278 بكسل');
// 'الأبعاد ⁦1701×1278⁩ بكسل' — renders in the right order, never flipped

arabicCount(0);   // 'مجاني'
arabicCount(1);   // 'نقطة واحدة'
arabicCount(2);   // 'نقطتان'
arabicCount(5);   // '5 نقاط'
arabicCount(12);  // '12 نقطة'

toArabicIndic('صفحة 123');        // 'صفحة ١٢٣'
pdfLayerRuns('دواة مسح المستند ١٢٣');
// [{text:'المستند مسح دواة',order:'visual'},{text:'١٢٣',order:'logical'}]
// Arabic words in visual order extract correctly from an invisible PDF layer;
// a single logical-order string extracts fully reversed. Digits stay logical.

auditRtl('<div style="margin-left:8px">الأبعاد 1701×1278</div>');
// [{rule:'physical-css',...},{rule:'unisolated-dimension',...},{rule:'missing-dir-rtl',...}]
```

## API
| Function | What it does |
|---|---|
| `isolate(token, dir?)` | Wrap a token in Unicode bidi isolates (FSI/RLI/LRI…PDI) |
| `isolateNumbers(text)` | Isolate every dimension/number token in a string (idempotent) |
| `hasArabic(text)` | Detect Arabic-script characters |
| `arabicCount(n, forms?)` | Correct Arabic count grammar (customizable nouns) |
| `toArabicIndic(x)` / `toWesternDigits(x)` | 123 ↔ ١٢٣ conversion (incl. Persian digits) |
| `pdfLayerRuns(line)` | Positioned runs for a searchable Arabic PDF text layer |
| `auditRtl(html)` | Flag physical CSS, un-isolated dimensions, missing `dir="rtl"`, empty controls |

## Why not just use CSS?
`unicode-bidi: isolate` and `<bdi>` help in the DOM, but strings also travel to canvas, PDF metadata, notifications, share sheets, and native bridges where CSS does not exist. Unicode isolates travel with the text itself.

## Tests
```bash
npm test   # node:test, 15 tests, no dev dependencies
```

## License
MIT © Islam Shaaban — use it in commercial apps freely, attribution appreciated.
