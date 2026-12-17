<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0d1117,60:003314,100:00ff66&height=150&section=header&text=scrape-web&fontSize=45&fontColor=ffffff&fontAlignY=45&animation=fadeIn" width="100%" />
</div>

<div align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=500&size=16&duration=2800&pause=1000&color=00FF66&center=true&vCenter=true&width=560&height=40&lines=Node.js+%2B+Cheerio+web+scraper;Cek+robots.txt+%E2%80%A2+Ada+jeda+%E2%80%A2+Simpan+ke+JSON;Simpel%2C+ringan%2C+nggak+spam" alt="Typing SVG" />
</div>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Cheerio-E88C1F?style=flat-square&logo=cheerio&logoColor=white" />
  <img src="https://img.shields.io/badge/Output-JSON-0d1117?style=flat-square&logo=json&logoColor=00ff66" />
</p>

Script Node.js simpel buat ngambil data halaman publik dari website pakai `cheerio`. Udah ada cek `robots.txt`, jeda antar request, sama batas kedalaman biar nggak spam.

## Cara pakai

Install dulu dependensinya:

```bash
npm init -y
npm install cheerio
```

Terus edit bagian atas `scrape.js` (target URL, batas halaman, kedalaman, jeda):

```js
const target = "[https://example.com](https://example.com)";
const maksHalaman = 20;
const maksKedalaman = 2;
const jeda = 1000;
const fileHasil = "hasil.json";
```

Jalanin:

```bash
node scrape.js
```

Hasilnya langsung kesimpen di `hasil.json` (isinya judul, deskripsi, h1–h3, link internal/eksternal, gambar, script, css, sama cuplikan teks).

---

Pakai buat situs publik yang ngebolehin scraping aja (misalnya `books.toscrape.com`). Jangan lupa masukin `hasil.json` sama `node_modules/` ke `.gitignore` sebelum di-push.

<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:00ff66,60:003314,100:0d1117&height=90&section=footer" width="100%" />
</div>
