(function () {
  const { $, esc, passage, votd, store, progress, award, versesLearned, speak, confetti, refreshStats, Versions } = VP;

  // Short, kid-friendly verses. References and names are curated here so the page can list them
  // without calling the API for every verse; the words come from the chosen Bible when you pick one.
  // `len` is the rough word count in the BSB (only used to label Short / Medium / Long).
  const VERSES = [
    ["1TH.5.16", "1 Thessalonians 5:16", 4], ["1CO.16.14", "1 Corinthians 16:14", 4], ["1JN.4.19", "1 John 4:19", 7],
    ["GEN.1.1", "Genesis 1:1", 10], ["PSA.56.3", "Psalm 56:3", 10], ["PHP.4.13", "Philippians 4:13", 11],
    ["1PE.5.7", "1 Peter 5:7", 11], ["LUK.6.31", "Luke 6:31", 11], ["PRO.15.1", "Proverbs 15:1", 13],
    ["PSA.34.18", "Psalm 34:18", 13], ["PRO.17.17", "Proverbs 17:17", 13], ["PSA.119.105", "Psalm 119:105", 14],
    ["PSA.136.1", "Psalm 136:1", 14], ["PRO.3.5", "Proverbs 3:5", 15], ["MAT.11.28", "Matthew 11:28", 16],
    ["PSA.118.24", "Psalm 118:24", 17], ["EPH.4.32", "Ephesians 4:32", 17], ["PSA.139.14", "Psalm 139:14", 20],
    ["MAT.5.16", "Matthew 5:16", 23], ["MAT.19.14", "Matthew 19:14", 25], ["JHN.3.16", "John 3:16", 26],
    ["JOS.1.9", "Joshua 1:9", 29], ["ISA.41.10", "Isaiah 41:10", 35],
  ].map(([ref, name, len]) => ({ ref, name, len }));

  const MODES = [
    { id: "tap", e: "🐣", n: "Tap the Words", d: "Great for little ones. Tap the words in order.", bg: "#ffe28a" },
    { id: "copy", e: "⌨️", n: "Copy It", d: "Type the verse you see.", bg: "#cdeaff" },
    { id: "peek", e: "🕵️", n: "Peek", d: "Only the first letters show.", bg: "#ffdff0" },
    { id: "memory", e: "🧠", n: "Memory", d: "Words are hidden. Can you remember?", bg: "#e3d6ff" },
  ];

  const norm = (w) => w.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  function tokenize(text) {
    const out = [];
    text.split(/\s+/).filter(Boolean).forEach((raw) => {
      const n = norm(raw);
      if (!n && out.length) out[out.length - 1].raw += " " + raw; // stray dash/quote stays with the last word
      else if (n) out.push({ raw, n });
    });
    return out;
  }
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const secPick = $("#pick"), secModes = $("#modes"), secBoard = $("#board"), versesEl = $("#verses");
  let todayRef = null;
  let cur = null, mode = null;

  const stars = (ref, m) => progress()[ref + "|" + m] || 0;
  function show(which) { secPick.hidden = which !== "pick"; secModes.hidden = which !== "modes"; secBoard.hidden = which !== "board"; window.scrollTo({ top: 0 }); }

  /* ---------- Pick a verse ---------- */
  const lvlN = (n) => (n <= 10 ? "🌱 Short" : n <= 20 ? "🌿 Medium" : "🌳 Long");
  let list = VERSES.slice();

  async function load(ref) {
    const p = await passage(ref);
    return { ref, p, words: tokenize(p.content) };
  }

  async function init() {
    const param = new URLSearchParams(location.search).get("ref");
    try { todayRef = (await votd()).passage_id; } catch { /* the list still works without it */ }
    const extra = [todayRef, param].filter((r, i, a) => r && a.indexOf(r) === i && !VERSES.some((v) => v.ref === r));
    // Today's verse (and any ?ref= verse) isn't in our list, so look up its name and length.
    const found = await Promise.all(extra.map((r) => passage(r).then((p) => ({ ref: r, name: p.reference, len: tokenize(p.content).length })).catch(() => null)));
    const specials = found.filter(Boolean);
    list = [...specials, ...VERSES];
    renderPick();
    if (param) { const it = list.find((x) => x.ref === param); if (it) pickVerse(it); }
  }

  function renderPick() {
    versesEl.innerHTML = list.map((it, i) => `
      <button class="vcard pop" style="animation-delay:${Math.min(i, 12) * 40}ms" data-i="${i}">
        ${it.ref === todayRef ? `<span class="tag" style="background:var(--coral);color:#fff;justify-self:start">Today's verse</span>` : ""}
        <h3>${esc(it.name)}</h3>
        <span class="meta">${lvlN(it.len)}</span>
        <span class="badges" aria-label="Your stars">${MODES.map((m) => `<span class="${stars(it.ref, m.id) ? "got" : ""}" title="${m.n}">${m.e}</span>`).join("")}</span>
      </button>`).join("");
    versesEl.onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) pickVerse(list[+b.dataset.i]); };
  }

  // Only the verse you pick is fetched, so opening the game costs just a couple of requests.
  async function pickVerse(it) {
    versesEl.innerHTML = `<div class="loading" style="grid-column:1/-1">Getting ${esc(it.name)}…</div>`;
    try { chooseVerse(await load(it.ref)); }
    catch (err) { versesEl.innerHTML = `<div style="grid-column:1/-1">${VP.errorHtml(err, "that verse")}</div>`; }
  }

  /* ---------- Pick a mode ---------- */
  function chooseVerse(it) {
    cur = it;
    secModes.innerHTML = `
      <div class="page-head" style="margin-bottom:.4rem"><h1>${esc(it.p.reference)}</h1><p>${lvlN(it.words.length)} · ${it.words.length} words · ${esc(it.p.fallback ? "BSB" : Versions.current().abbr)}</p></div>
      <div class="card" style="text-align:center;--sh:var(--mint)"><p class="verse-text">“${esc(it.p.content)}”</p>
        <div class="row center" style="margin-top:1rem"><button class="btn small sky" id="say">🔊 Read to me first</button></div></div>
      <div class="modes">${MODES.map((m) => {
        const s = stars(it.ref, m.id);
        return `<button class="mode" style="--bg:${m.bg}" data-m="${m.id}"><span class="big">${m.e}</span><b>${m.n}</b><span class="d">${m.d}</span><div style="margin-top:.4rem;font-size:1.2rem">${"⭐".repeat(s)}${"☆".repeat(3 - s)}</div></button>`;
      }).join("")}</div>
      <p style="text-align:center"><button class="btn small white" id="back">⬅️ Pick another verse</button></p>`;
    show("modes");
    $("#say").onclick = (e) => speak(`${it.p.reference}. ${it.p.content}`, e.currentTarget);
    $("#back").onclick = () => { renderPick(); show("pick"); };
    secModes.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => play(b.dataset.m)));
  }

  /* ---------- Play ---------- */
  function play(m) {
    mode = m; if (window.speechSynthesis) speechSynthesis.cancel();
    const meta = MODES.find((x) => x.id === m);
    const words = cur.words;
    let idx = 0, mistakes = 0, hints = 0;
    const revealed = new Set();

    secBoard.innerHTML = `<div class="card board">
      <div class="board-top"><h2>${meta.e} ${esc(cur.p.reference)}</h2>
        <div class="row"><button class="btn small white" id="hint" ${m === "tap" || m === "copy" ? "hidden" : ""}>💡 Hint</button><button class="btn small white" id="quit">✖ Quit</button></div></div>
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${words.length}"><i id="bar"></i></div>
      <div class="words" id="words" aria-live="polite"></div>
      <div id="input"></div></div>`;
    show("board");
    const wordsEl = $("#words"), bar = $("#bar");
    $("#quit").onclick = () => chooseVerse(cur);

    function maskFor(w, i) {
      if (m === "peek") { let first = true; return w.raw.replace(/[A-Za-z0-9]/g, (c) => (first ? ((first = false), c) : "_")); }
      return "•••";
    }
    function paint() {
      wordsEl.innerHTML = words.map((w, i) => {
        const done = i < idx, isCur = i === idx;
        const showReal = done || m === "copy" || revealed.has(i);
        const text = showReal ? w.raw : maskFor(w, i);
        if (m === "tap" && !done) return `<span class="w ${isCur ? "cur" : ""}" style="min-width:2.2em">${isCur ? "?" : "·"}</span>`;
        return `<span class="w ${done ? "done" : isCur ? "cur" : ""}">${esc(text)}</span>`;
      }).join("");
      bar.style.width = (idx / words.length * 100) + "%";
      $(".progress").setAttribute("aria-valuenow", idx);
    }

    function advance() {
      idx++; paint();
      if (idx >= words.length) finish();
    }

    if (m === "tap") {
      const chips = shuffle(words.map((w, i) => ({ w, i })));
      $("#input").innerHTML = `<p class="muted">Tap the next word:</p><div class="chips-pick" id="chips">${chips.map((c, k) => `<button class="pill" data-k="${k}">${esc(c.w.raw)}</button>`).join("")}</div>`;
      $("#chips").onclick = (e) => {
        const b = e.target.closest("[data-k]"); if (!b || b.classList.contains("used")) return;
        const c = chips[+b.dataset.k];
        if (c.w.n === words[idx].n) { b.classList.add("used"); advance(); }
        else { mistakes++; b.classList.remove("wiggle"); void b.offsetWidth; b.classList.add("wiggle"); }
      };
    } else {
      $("#input").innerHTML = `<div class="typer"><input id="t" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Type the next word" aria-label="Type the next word"></div>
        <p class="muted" style="margin-top:.7rem">Type each word. It moves on by itself when you get it right!</p>`;
      const t = $("#t"); t.focus();
      let wasBad = false;
      t.addEventListener("input", () => {
        const v = norm(t.value), target = words[idx].n;
        if (v && v === target) { t.value = ""; t.className = ""; wasBad = false; advance(); if (idx >= words.length) return; }
        else if (!v) { t.className = ""; wasBad = false; }
        else if (target.startsWith(v)) { t.className = "ok"; wasBad = false; }
        else { t.className = "bad"; if (!wasBad) { mistakes++; wasBad = true; } }
      });
      $("#hint").onclick = () => { if (!revealed.has(idx)) { revealed.add(idx); hints++; paint(); } t.focus(); };
    }
    paint();

    function finish() {
      const s = mistakes <= 1 && hints === 0 ? 3 : mistakes <= 4 && hints <= 2 ? 2 : 1;
      const p = progress(), k = cur.ref + "|" + m, prev = p[k] || 0;
      if (s > prev) { p[k] = s; store.set("progress", p); }
      refreshStats();
      award(m); if (s === 3) award("perfect");
      const learned = versesLearned(); if (learned >= 5) award("learn5"); if (learned >= 10) award("learn10");
      confetti(s * 60);

      const nextMode = MODES[MODES.findIndex((x) => x.id === m) + 1];
      const msg = s === 3 ? "Amazing!" : s === 2 ? "Great job!" : "You did it!";
      secBoard.innerHTML = `<div class="card result-big pop" style="--sh:var(--sun)">
        <div class="stars" aria-label="${s} stars">${"⭐".repeat(s)}${"☆".repeat(3 - s)}</div>
        <h2>${msg}</h2>
        <p class="muted">${mistakes} mix-up${mistakes === 1 ? "" : "s"}${hints ? ` · ${hints} hint${hints === 1 ? "" : "s"}` : ""}${s > prev && prev ? " · New best!" : ""}</p>
        <p class="ref" style="margin-top:1rem">${esc(cur.p.reference)}</p>
        <p class="verse-text">“${esc(cur.p.content)}”</p>
        <div class="row center" style="margin-top:1.4rem">
          <button class="btn sky" id="again">🔁 Again</button>
          ${nextMode ? `<button class="btn mint" id="up">${nextMode.e} Try ${nextMode.n}</button>` : ""}
          <button class="btn pink" id="more">📚 More verses</button>
        </div></div>`;
      $("#again").onclick = () => play(m);
      if (nextMode) $("#up").onclick = () => play(nextMode.id);
      $("#more").onclick = () => { renderPick(); show("pick"); };
    }
  }

  init().catch((e) => {
    console.error(e);
    versesEl.innerHTML = `<div style="grid-column:1/-1">${VP.errorHtml(e, "the game")}</div>`;
  });
})();
