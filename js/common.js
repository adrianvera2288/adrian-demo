/* Verse Pals: shared helpers (YouVersion Platform API, nav, stickers, etc.)
   This is a static site, so the app key is visible in the page source. */
(function () {
  const APP_KEY = "CkyoccQx9VVpzgoPPWsBwffcHQNTJ2xi9uJbPtbQya05Q5MY";
  const API = "https://api.youversion.com/v1";
  const HEADERS = { "X-YVP-App-Key": APP_KEY };
  const DEFAULT_VERSION = 3034; // BSB

  /* ---------- tiny storage helper ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("vp_" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("vp_" + k, JSON.stringify(v)); } catch { /* private mode */ } },
  };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);

  /* ---------- API (with a small browser cache and rate-limit handling) ---------- */
  // The App Key has a request allowance shared by every visitor, so we cache
  // responses in this browser for as long as the API's Cache-Control allows.
  const CACHE_PREFIX = "vpc_";
  const MAX_TTL = 86400;
  function cacheGet(k) {
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + k); if (!raw) return undefined;
      const o = JSON.parse(raw);
      if (Date.now() > o.exp) { localStorage.removeItem(CACHE_PREFIX + k); return undefined; }
      return o.body;
    } catch { return undefined; }
  }
  function cacheSet(k, body, secs) {
    if (!secs || secs <= 0) return;
    const val = JSON.stringify({ exp: Date.now() + Math.min(secs, MAX_TTL) * 1000, body });
    try { localStorage.setItem(CACHE_PREFIX + k, val); }
    catch { // storage full: drop our cached responses and try once more
      try { Object.keys(localStorage).filter((x) => x.startsWith(CACHE_PREFIX)).forEach((x) => localStorage.removeItem(x)); localStorage.setItem(CACHE_PREFIX + k, val); } catch { /* give up */ }
    }
  }
  const ttlFrom = (r, path) => {
    const cc = r.headers.get("cache-control") || "";
    const m = /max-age=(\d+)/.exec(cc);
    if (/no-store|no-cache/.test(cc)) return 0;
    if (m) return +m[1];
    return path.startsWith("/search-") ? 600 : 0; // search results: reuse for 10 minutes
  };

  // A 429 from the API has no CORS headers, so the browser reports it as a failed fetch.
  // We treat any failed fetch while online as "the API is busy" and pause briefly.
  let busyUntil = 0;
  function busyError() { const e = new Error("busy"); e.status = 429; e.busy = true; return e; }

  async function api(path, params = {}) {
    const u = new URL(API + path);
    for (const [k, v] of Object.entries(params)) {
      if (v == null) continue;
      if (Array.isArray(v)) v.forEach((x) => u.searchParams.append(k + "[]", x));
      else u.searchParams.set(k, v);
    }
    const key = u.toString();
    const hit = cacheGet(key);
    if (hit !== undefined) return hit;
    if (Date.now() < busyUntil) throw busyError();
    let r;
    try { r = await fetch(u, { headers: HEADERS }); }
    catch {
      if (navigator.onLine === false) { const e = new Error("offline"); e.offline = true; throw e; }
      busyUntil = Date.now() + 15000;
      throw busyError();
    }
    if (r.status === 204) return null;
    if (r.status === 429) { busyUntil = Date.now() + 15000; throw busyError(); }
    if (!r.ok) { const e = new Error("API " + r.status); e.status = r.status; throw e; }
    const body = await r.json();
    cacheSet(key, body, ttlFrom(r, path));
    return body;
  }

  // Friendly message for a failed request (used by every page).
  function errorHtml(err, what = "that") {
    if (err && err.busy) return `<div class="empty"><div class="big">🐝</div><h2>Lots of friends are here right now!</h2><p class="muted">Please wait a few minutes and try again.</p><button class="btn" onclick="location.reload()">Try again</button></div>`;
    if (err && err.offline) return `<div class="empty"><div class="big">📡</div><h2>No internet</h2><p class="muted">Check your connection and try again.</p><button class="btn" onclick="location.reload()">Try again</button></div>`;
    return `<div class="empty"><div class="big">🌧️</div><h2>Oops! We couldn't get ${what}.</h2><p class="muted">Please try again in a moment.</p><button class="btn" onclick="location.reload()">Try again</button></div>`;
  }

  /* ---------- Bible versions ---------- */
  // Kid-friendly picks from the English Bibles this app can use.
  const VERSIONS = [
    { id: 3034, abbr: "BSB", name: "Berean Standard Bible", blurb: "Clear and easy to read. Our favorite!" },
    { id: 206, abbr: "WEB", name: "World English Bible", blurb: "Modern English words." },
    { id: 1932, abbr: "FBV", name: "Free Bible Version", blurb: "Everyday words, like how we talk." },
    { id: 12, abbr: "ASV", name: "American Standard Version", blurb: "Old-fashioned words from long ago." },
    { id: 2660, abbr: "LSV", name: "Literal Standard Version", blurb: "Follows the original words closely." },
    { id: 110, abbr: "NIrV", name: "New International Reader's Version", blurb: "Short, simple sentences made for young readers.", by: "Biblica" },
    { id: 111, abbr: "NIV", name: "New International Version", blurb: "A very popular Bible in clear, modern English.", by: "Biblica" },
    { id: 2530, abbr: "PEV", name: "Plain English Version", blurb: "Told in plain, storytelling English, with Aboriginal Australian English wording.", by: "Wycliffe Bible Translators" },
  ];
  const Versions = {
    list: VERSIONS,
    currentId() { return store.get("version", DEFAULT_VERSION); },
    current() { return VERSIONS.find((v) => v.id === this.currentId()) || VERSIONS[0]; },
    set(id) { store.set("version", id); },
  };

  /* ---------- Passages (cached per page load) ---------- */
  const passCache = new Map();
  function passage(ref, versionId = Versions.current().id) {
    const k = versionId + "|" + ref;
    if (!passCache.has(k)) {
      const p = api(`/bibles/${versionId}/passages/${encodeURIComponent(ref)}`)
        .catch(async (e) => {
          // If a version isn't available to this app, fall back to the BSB.
          if ((e.status === 403 || e.status === 404) && versionId !== DEFAULT_VERSION) {
            const r = await api(`/bibles/${DEFAULT_VERSION}/passages/${encodeURIComponent(ref)}`);
            return { ...r, fallback: true };
          }
          throw e;
        })
        .then((r) => ({ ...r, content: cleanText(r.content) }))
        .catch((e) => { passCache.delete(k); throw e; });
      passCache.set(k, p);
    }
    return passCache.get(k);
  }
  // Remove a leading psalm heading like "A Psalm of David." and tidy spaces.
  function cleanText(t) { return String(t || "").replace(/^A (Psalm|Song|Prayer)[^.]*\.\s+/i, "").replace(/\s+/g, " ").trim(); }

  /* ---------- Images ---------- */
  const imgCache = new Map();
  function imageRecord(id) {
    if (!imgCache.has(id)) imgCache.set(id, api("/images/" + encodeURIComponent(id)).catch((e) => { imgCache.delete(id); throw e; }));
    return imgCache.get(id);
  }
  function imgUrl(rec, size = "card") { const u = new URL(rec.image_url); u.searchParams.set("size", size); return u.toString(); }

  function dayOfYear(d = new Date()) { return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000); }
  const votdCache = {};
  function votd() {
    const day = dayOfYear();
    return (votdCache[day] ||= api("/verse-of-the-days/" + day, { language_ranges: ["en"] }));
  }

  /* ---------- Stars, stickers, streaks ---------- */
  const STICKERS = [
    { id: "hello", e: "👋", n: "Hello Friend", h: "Visit Verse Pals" },
    { id: "loud", e: "🔊", n: "Loud & Proud", h: "Have a verse read to you" },
    { id: "detective", e: "🔎", n: "Verse Detective", h: "Find a verse with search" },
    { id: "artist", e: "🎨", n: "Little Artist", h: "Open a verse picture" },
    { id: "explorer", e: "📖", n: "Bible Explorer", h: "Switch to a new Bible" },
    { id: "feelings", e: "😊", n: "Feelings Friend", h: "Tell us how you feel" },
    { id: "jar", e: "🍯", n: "Jar Opener", h: "Pull a surprise verse" },
    { id: "tap", e: "🐣", n: "Tiny Tapper", h: "Finish a Tap-the-Words game" },
    { id: "copy", e: "⌨️", n: "Speedy Typer", h: "Finish a Copy-It game" },
    { id: "peek", e: "🕵️", n: "Sharp Eyes", h: "Finish a Peek game" },
    { id: "memory", e: "🧠", n: "Memory Master", h: "Finish a Memory game" },
    { id: "perfect", e: "💎", n: "Perfect Score", h: "Get 3 stars on a game" },
    { id: "learn5", e: "🏆", n: "Verse Collector", h: "Learn 5 verses" },
    { id: "learn10", e: "🦁", n: "Brave Lion", h: "Learn 10 verses" },
    { id: "streak3", e: "🔥", n: "3-Day Streak", h: "Visit 3 days in a row" },
    { id: "streak7", e: "🚀", n: "7-Day Rocket", h: "Visit 7 days in a row" },
    { id: "painter", e: "🖌️", n: "Master Painter", h: "Save a picture in the Art Studio" },
    { id: "colors8", e: "🌈", n: "Color Explorer", h: "Use 8 different colors in one picture" },
    { id: "journey", e: "🧭", n: "First Journey", h: "Finish a Bible Adventure" },
    { id: "traveler", e: "🗺️", n: "Traveler", h: "Finish 3 Bible Adventures" },
    { id: "worldwalker", e: "🌍", n: "World Walker", h: "Finish all 7 Bible Adventures" },
    { id: "shepherd", e: "🐑", n: "Little Shepherd", h: "Finish The Night in Bethlehem" },
    { id: "river", e: "🕊️", n: "River Friend", h: "Finish Jesus at the Jordan River" },
    { id: "sailor", e: "⛵", n: "Brave Sailor", h: "Finish The Storm on the Sea" },
    { id: "sharer", e: "🍞", n: "Super Sharer", h: "Finish A Boy's Lunch" },
    { id: "friend", e: "🌳", n: "Tree Friend", h: "Finish The Man in the Tree" },
    { id: "hosanna", e: "🌴", n: "Hosanna Helper", h: "Finish The Road to Jerusalem" },
    { id: "easter", e: "🌅", n: "Easter Messenger", h: "Finish Easter Morning" },
  ];

  function progress() { return store.get("progress", {}); }
  function totalStars() { return Object.values(progress()).reduce((a, b) => a + b, 0); }
  function versesLearned() { return new Set(Object.keys(progress()).map((k) => k.split("|")[0])).size; }

  function award(id) {
    const got = store.get("stickers", []);
    if (got.includes(id)) return;
    got.push(id); store.set("stickers", got);
    const s = STICKERS.find((x) => x.id === id);
    if (s) toast(s.e, `New sticker: ${s.n}!`);
    refreshStats();
  }

  function dayKey(d = new Date()) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function streak() {
    const days = new Set(store.get("days", []));
    let n = 0; const d = new Date();
    if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
    while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function touchToday() {
    const days = store.get("days", []);
    const k = dayKey();
    if (!days.includes(k)) { days.push(k); store.set("days", days.slice(-60)); }
    const s = streak();
    if (s >= 3) award("streak3");
    if (s >= 7) award("streak7");
  }

  /* ---------- Nav ---------- */
  const PAGES = [
    ["index.html", "Today", "☀️", "#ffc83d"],
    ["search.html", "Find a Verse", "🔎", "#4cb5ff"],
    ["art.html", "Verse Art", "🖼️", "#ff8fc7"],
    ["studio.html", "Art Studio", "🎨", "#ff6f61"],
    ["adventure.html", "Adventures", "🧭", "#8bd3ff"],
    ["game.html", "Play", "⌨️", "#2fd6a3"],
    ["feelings.html", "Feelings", "😊", "#ff6f61"],
    ["stickers.html", "Stickers", "⭐", "#c3a6ff"],
    ["versions.html", "Bibles", "📖", "#ffc83d"],
  ];
  const LOGO = `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#1d2540" stroke-width="3" stroke-linecap="round">
    <g stroke="#ffc83d" stroke-width="4"><path d="M24 3v6M24 39v6M3 24h6M39 24h6M9 9l4 4M35 35l4 4M9 39l4-4M35 13l4-4"/></g>
    <circle cx="24" cy="24" r="13" fill="#ffc83d"/><circle cx="19" cy="22" r="1.6" fill="#1d2540" stroke="none"/><circle cx="29" cy="22" r="1.6" fill="#1d2540" stroke="none"/>
    <path d="M18.5 28c3 4 8 4 11 0" fill="none"/></g></svg>`;

  function renderNav(active) {
    const el = document.getElementById("nav");
    if (!el) return;
    const links = PAGES.map(([href, label, emo, c]) =>
      `<a href="${href}" style="--c:${c}" class="${href === active ? "on" : ""}"><span class="e">${emo}</span>${label}</a>`).join("");
    el.className = "nav";
    el.innerHTML = `<div class="nav-in">
      <a class="logo" href="index.html">${LOGO}<span>Verse <b>Pals</b></span></a>
      <div class="chips"><a class="chip-stat" href="stickers.html" data-stars>⭐ 0</a><a class="chip-stat v" href="versions.html" data-ver>📖 BSB</a></div>
      <button class="burger" aria-label="Menu" aria-expanded="false">☰</button>
      <nav class="links" aria-label="Main">${links}
        <div class="chips-m"><a class="chip-stat" href="stickers.html" data-stars>⭐ 0</a><a class="chip-stat v" href="versions.html" data-ver>📖 BSB</a></div>
      </nav></div>`;
    const burger = $(".burger", el), menu = $(".links", el);
    burger.addEventListener("click", () => { const o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); burger.textContent = o ? "✕" : "☰"; });
    refreshStats();
  }
  function refreshStats() {
    document.querySelectorAll("[data-stars]").forEach((e) => (e.textContent = "⭐ " + totalStars()));
    document.querySelectorAll("[data-ver]").forEach((e) => (e.textContent = "📖 " + Versions.current().abbr));
  }

  function renderFooter() {
    const f = document.createElement("footer");
    f.innerHTML = `Made with 💛 · Bible text from <a href="https://developers.youversion.com/overview" target="_blank" rel="noopener">YouVersion Platform</a> · Always ask a grown-up if you have questions about the Bible`;
    document.body.appendChild(f);
    const b = document.createElement("div"); b.className = "blobs"; b.setAttribute("aria-hidden", "true"); b.innerHTML = "<i></i><i></i><i></i><i></i>";
    document.body.prepend(b);
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(emoji, text) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.innerHTML = `<span class="em">${emoji}</span><span>${esc(text)}</span>`;
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
    confetti(40);
  }

  /* ---------- Confetti ---------- */
  function confetti(count = 120) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = document.createElement("canvas"); c.className = "confetti";
    c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
    const g = c.getContext("2d"), cols = ["#ffc83d", "#4cb5ff", "#ff6f61", "#2fd6a3", "#9b6bff", "#ff8fc7"];
    const ps = Array.from({ length: count }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * .4, w: 8 + Math.random() * 8, h: 6 + Math.random() * 8, vx: -2 + Math.random() * 4, vy: 3 + Math.random() * 4, r: Math.random() * 6, vr: -.2 + Math.random() * .4, c: cols[(Math.random() * cols.length) | 0] }));
    let f = 0;
    (function tick() {
      g.clearRect(0, 0, c.width, c.height);
      ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); });
      if (++f < 150) requestAnimationFrame(tick); else c.remove();
    })();
  }

  /* ---------- Read aloud ---------- */
  function speak(text, btn) {
    if (!("speechSynthesis" in window)) { toast("🔇", "Your device can't read aloud."); return; }
    const synth = speechSynthesis;
    if (synth.speaking) { synth.cancel(); if (btn) btn.dataset.speaking = ""; return; }
    const u = new SpeechSynthesisUtterance(text); u.rate = .9; u.pitch = 1.1;
    u.onend = u.onerror = () => { if (btn) delete btn.dataset.speaking; };
    synth.speak(u); award("loud");
  }

  /* ---------- Lightbox for verse art ---------- */
  async function openArt(rec, refText) {
    award("artist");
    const box = document.createElement("div");
    box.className = "lightbox"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
    box.innerHTML = `<div class="card pop" style="--sh:var(--pink)">
      <button class="btn small coral x" aria-label="Close">✕</button>
      <img src="${esc(imgUrl(rec, "card"))}" alt="Verse art for ${esc(rec.passage_id)}" width="${rec.width}" height="${rec.height}">
      <p class="ref" data-ref>${esc(refText || rec.passage_id)}</p>
      <p class="verse-text" data-txt style="font-size:1.1rem"></p>
      <p class="muted">${esc(rec.attribution || "")}</p>
      <div class="row center" style="margin-top:.8rem">
        <button class="btn small sky" data-say>🔊 Read to me</button>
        <a class="btn small" href="${esc(imgUrl(rec, "full"))}" target="_blank" rel="noopener">🖼️ Big picture</a>
        <a class="btn small pink" href="studio.html?ref=${encodeURIComponent(rec.passage_id)}">🎨 Color it</a>
        <a class="btn small mint" href="game.html?ref=${encodeURIComponent(rec.passage_id)}">⌨️ Practice</a>
      </div></div>`;
    document.body.appendChild(box);
    const close = () => { box.remove(); document.removeEventListener("keydown", onKey); };
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".x")) close(); });
    $(".x", box).focus();
    let text = "";
    try { const p = await passage(rec.passage_id); text = p.content; $("[data-ref]", box).textContent = p.reference; $("[data-txt]", box).textContent = text; } catch { /* art still shows */ }
    $("[data-say]", box).addEventListener("click", (e) => text && speak(text, e.currentTarget));
  }

  window.VP = { api, errorHtml, store, esc, $, Versions, passage, imageRecord, imgUrl, votd, dayOfYear, STICKERS, award, progress, totalStars, versesLearned, streak, touchToday, renderNav, refreshStats, toast, confetti, speak, openArt };

  document.addEventListener("DOMContentLoaded", () => { renderFooter(); renderNav(document.body.dataset.page); VP.touchToday(); award("hello"); });
})();
