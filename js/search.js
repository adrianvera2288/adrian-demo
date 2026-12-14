(function () {
  const { $, esc, api, passage, imageRecord, imgUrl, Versions, speak, openArt, award } = VP;

  // Kid-friendly starter topics (curated on purpose; we don't show community "trending" searches to kids).
  const TOPICS = [
    ["💛", "God loves me", "#ffc83d"], ["🦁", "brave", "#ff6f61"], ["🤝", "kindness", "#2fd6a3"], ["🙏", "pray", "#9b6bff"],
    ["👫", "friends", "#4cb5ff"], ["🎉", "joy", "#ff8fc7"], ["🌍", "creation", "#2fd6a3"], ["💡", "light", "#ffc83d"],
    ["🙌", "thankful", "#ff8fc7"], ["🕊️", "peace", "#4cb5ff"], ["🌈", "hope", "#9b6bff"], ["🐑", "shepherd", "#ff6f61"],
  ];
  // Keep results gentle for little readers: skip very long verses and Song of Solomon.
  const SKIP_BOOKS = new Set(["SNG"]);
  const MAX_WORDS = 45;
  const MAX_SHOWN = 6;

  const out = $("#out"), q = $("#q");
  $("#topics").innerHTML = TOPICS.map(([e, t, c]) => `<button class="pill" style="--c:${c}" data-t="${esc(t)}">${e} ${esc(t)}</button>`).join("");
  $("#topics").addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b) run(b.dataset.t); });
  $("#form").addEventListener("submit", (e) => { e.preventDefault(); run(q.value); });

  let token = 0;
  async function run(term) {
    term = (term || "").trim().slice(0, 100);
    if (!term) { q.focus(); return; }
    q.value = term;
    history.replaceState(null, "", "?q=" + encodeURIComponent(term));
    document.querySelectorAll("#topics .pill").forEach((p) => p.classList.toggle("on", p.dataset.t === term));
    const mine = ++token;
    out.innerHTML = `<div class="loading">Looking for “${esc(term)}”…</div>`;
    try {
      const res = await api("/search-unified", { query: term, bible_id: Versions.current().id, language_ranges: ["en"] });
      if (mine !== token) return;
      award("detective");
      const refs = (res.verses || []).map((v) => v.reference).filter((r) => !SKIP_BOOKS.has(r.split(".")[0]));
      let lastErr = null;
      const texts = await Promise.all(refs.slice(0, 8).map((r) => passage(r).catch((e) => { lastErr = e; return null; })));
      if (!texts.some(Boolean) && refs.length && lastErr) throw lastErr;
      if (mine !== token) return;
      const verses = texts.filter((p) => p && p.content.split(/\s+/).length <= MAX_WORDS).slice(0, MAX_SHOWN);
      const imgs = await Promise.all((res.images || []).slice(0, 6).map((i) => imageRecord(i.id).catch(() => null)));
      if (mine !== token) return;
      render(term, res, verses, imgs.filter(Boolean));
    } catch (err) {
      console.error(err);
      if (mine !== token) return;
      out.innerHTML = VP.errorHtml(err, "results");
    }
  }

  function render(term, res, verses, imgs) {
    const did = (res.did_you_mean || []).slice(0, 3);
    const topics = (res.topics || []).slice(0, 8);
    let html = "";
    if (res.search_instead_for) html += `<p class="muted" style="text-align:center">Showing results for <b>${esc(res.search_instead_for)}</b>.</p>`;
    if (did.length) html += `<p class="muted" style="text-align:center">Did you mean: ${did.map((d) => `<button class="pill" data-t="${esc(d)}">${esc(d)}</button>`).join(" ")}</p>`;

    if (!verses.length) {
      html += `<div class="empty"><div class="big">🔭</div><h2>No verses found</h2><p class="muted">Try a simpler word, like “love” or “help”.</p></div>`;
    } else {
      html += `<div class="grid">` + verses.map((p, i) => `
        <article class="card result pop" style="animation-delay:${i * 60}ms">
          <p class="ref">${esc(p.reference)}</p>
          <p class="verse-text">“${esc(p.content)}”</p>
          <div class="row">
            <button class="btn small sky" data-say="${i}">🔊 Read</button>
            <a class="btn small mint" href="game.html?ref=${encodeURIComponent(p.id)}">⌨️ Practice</a>
            <a class="btn small pink" href="studio.html?ref=${encodeURIComponent(p.id)}">🎨 Color it</a>
          </div>
        </article>`).join("") + `</div>`;
    }

    if (imgs.length) {
      html += `<h2 class="section-title">🎨 Pictures</h2><div class="strip">` + imgs.map((r, i) =>
        `<button class="thumb" data-img="${i}" aria-label="Open verse picture for ${esc(r.passage_id)}"><img loading="lazy" src="${esc(imgUrl(r, "thumb"))}" alt="Verse art for ${esc(r.passage_id)}"></button>`).join("") + `</div>`;
    }
    if (topics.length) {
      html += `<h2 class="section-title">🧭 Related topics</h2><div class="row">` + topics.map((t) => `<button class="pill" data-t="${esc(t.text)}">${esc(t.text)}</button>`).join("") + `</div>`;
    }
    html += `<p class="note" style="margin-top:2rem">🧑‍🤝‍🧑 Grown-up tip: if a verse is confusing or a bit tricky, read it together and talk about it!</p>`;
    out.innerHTML = html;

    out.onclick = (e) => {
      const t = e.target.closest("[data-t]"); if (t) { run(t.dataset.t); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      const s = e.target.closest("[data-say]"); if (s) { const p = verses[+s.dataset.say]; speak(`${p.reference}. ${p.content}`, s); return; }
      const im = e.target.closest("[data-img]"); if (im) openArt(imgs[+im.dataset.img]);
    };
  }

  const start = new URLSearchParams(location.search).get("q");
  if (start) run(start);
})();
