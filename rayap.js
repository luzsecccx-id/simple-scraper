const cheerio = require("cheerio");
const fs = require("fs");

const target = "https://example.com";
const maksHalaman = 20;
const maksKedalaman = 2;
const jeda = 1000;
const fileHasil = "hasil.json";

const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

async function cekRobots(origin) {
  try {
    const res = await fetch(`${origin}/robots.txt`);
    if (!res.ok) return [];
    const teks = await res.text();
    const daftar = [];
    let semuaBot = false;

    for (let baris of teks.split(/\r?\n/)) {
      baris = baris.split("#")[0].trim();
      if (!baris) continue;
      if (/^user-agent:\s*\*$/i.test(baris)) {
        semuaBot = true;
      } else if (/^user-agent:/i.test(baris)) {
        semuaBot = false;
      } else if (semuaBot && /^disallow:/i.test(baris)) {
        const jalur = baris.replace(/^disallow:/i, "").trim();
        if (jalur) daftar.push(jalur);
      }
    }
    return daftar;
  } catch {
    return [];
  }
}

function rapikanUrl(href, dasar) {
  try {
    const u = new URL(href, dasar);
    u.hash = "";
    return u.href;
  } catch {
    return null;
  }
}

async function jalankan() {
  const awal = new URL(target);
  const origin = awal.origin;
  const diblokir = await cekRobots(origin);

  const sudahDikunjungi = new Set();
  const antrian = [{ url: awal.href, kedalaman: 0 }];
  const hasil = [];

  while (antrian.length > 0 && sudahDikunjungi.size < maksHalaman) {
    const { url, kedalaman } = antrian.shift();
    if (sudahDikunjungi.has(url)) continue;

    const u = new URL(url);
    if (u.origin !== origin) continue;
    if (diblokir.some((b) => u.pathname.startsWith(b))) {
      console.log("dilewati (robots.txt):", url);
      continue;
    }

    sudahDikunjungi.add(url);
    console.log(`[${sudahDikunjungi.size}/${maksHalaman}] ${url}`);

    try {
      const res = await fetch(url, { redirect: "follow" });
      const tipe = res.headers.get("content-type") || "";
      if (!res.ok || !tipe.includes("text/html")) continue;

      const html = await res.text();
      const $ = cheerio.load(html);

      const judul = $("title").text().trim();
      const deskripsi = $('meta[name="description"]').attr("content")?.trim() || "";

      const subjudul = [];
      $("h1, h2, h3").each((_, el) => {
        const t = $(el).text().trim();
        if (t) subjudul.push({ tag: el.tagName, teks: t });
      });

      const linkInternal = new Set();
      const linkEksternal = new Set();
      $("a[href]").each((_, el) => {
        const link = rapikanUrl($(el).attr("href"), url);
        if (!link || !link.startsWith("http")) return;
        if (new URL(link).origin === origin) linkInternal.add(link);
        else linkEksternal.add(link);
      });

      const gambar = [];
      $("img[src]").each((_, el) => {
        const src = rapikanUrl($(el).attr("src"), url);
        if (src) gambar.push({ src, alt: $(el).attr("alt") || "" });
      });

      const skrip = [];
      $("script[src]").each((_, el) => {
        const src = rapikanUrl($(el).attr("src"), url);
        if (src) skrip.push(src);
      });

      const css = [];
      $('link[rel="stylesheet"][href]').each((_, el) => {
        const href = rapikanUrl($(el).attr("href"), url);
        if (href) css.push(href);
      });

      $("script, style, noscript").remove();
      const teks = $("body").text().replace(/\s+/g, " ").trim().slice(0, 500);

      hasil.push({
        url,
        kedalaman,
        status: res.status,
        judul,
        deskripsi,
        subjudul,
        linkInternal: [...linkInternal],
        linkEksternal: [...linkEksternal],
        gambar,
        skrip,
        css,
        teks,
      });

      if (kedalaman < maksKedalaman) {
        for (const lanjut of linkInternal) {
          if (!sudahDikunjungi.has(lanjut)) {
            antrian.push({ url: lanjut, kedalaman: kedalaman + 1 });
          }
        }
      }
    } catch (err) {
      console.log("gagal:", url, err.message);
    }

    await tunggu(jeda);
  }

  fs.writeFileSync(fileHasil, JSON.stringify(hasil, null, 2));
  console.log("selesai ->", fileHasil, `(${hasil.length} halaman)`);
}

jalankan();
