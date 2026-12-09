(function () {
  const { $, esc, api, imageRecord, imgUrl, Versions, openArt } = VP;

  const TOPICS = [
    ["💛", "love", "#ffc83d"], ["🦁", "brave", "#ff6f61"], ["🤝", "kindness", "#2fd6a3"], ["🙏", "prayer", "#9b6bff"],
    ["🎉", "joy", "#ff8fc7"], ["🌍", "creation", "#2fd6a3"], ["💡", "light", "#ffc83d"], ["🙌", "thankful", "#ff8fc7"],
    ["🕊️", "peace", "#4cb5ff"], ["🌈", "hope", "#9b6bff"], ["💪", "strength", "#ff6f61"],
  ];
  const gal = $("#gal"), msg = $("#msg"), more = $("#more");
  $("#topics").innerHTML = TOPICS.map(([e, t, c]) => `<button class="pill" style="--c:${c}" data-t="${t}">${e} ${t}</button>`).join("");

  let topic = "", next = null, seq = 0, shown = [];

  async function load(t, append) {
    const mine = ++seq;
    if (!append) { topic = t; next = null; shown = []; gal.innerHTML = ""; msg.innerHTML = `<div class="loading">Painting the gallery…</div>`; more.hidden = true; }
    document.querySelectorAll("#topics .pill").forEach((p) => p.classList.toggle("on", p.dataset.t === topic));
    try {
      const res = await api("/search-images", { query: topic, bible_id: Versions.current().id, page_size: 8, page_token: append ? next : null });
      next = res.next_page_token || null;
      let lastErr = null;
      const recs = (await Promise.all((res.images || []).map((i) => imageRecord(i.id).catch((e) => { lastErr = e; return null; })))).filter(Boolean);
      if (!recs.length && (res.images || []).length && lastErr) throw lastErr;
      if (mine !== seq) return;
      msg.innerHTML = "";
      const start = shown.length;
      shown.push(...recs);
      gal.insertAdjacentHTML("beforeend", recs.map((r, i) =>
        `<button class="thumb pop" style="animation-delay:${i * 50}ms" data-i="${start + i}" aria-label="Open verse picture for ${esc(r.passage_id)}"><img loading="lazy" src="${esc(imgUrl(r, "thumb"))}" alt="Verse art for ${esc(r.passage_id)}" width="${r.width}" height="${r.height}"></button>`).join(""));
      if (!shown.length) msg.innerHTML = `<div class="empty"><div class="big">🖼️</div><h2>No pictures for that topic</h2><p class="muted">Try another topic!</p></div>`;
      more.hidden = !next;
    } catch (e) {
      console.error(e);
      if (mine === seq) msg.innerHTML = VP.errorHtml(e, "the pictures");
    }
  }

  $("#topics").addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b) load(b.dataset.t, false); });
  more.addEventListener("click", () => load(topic, true));
  gal.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) openArt(shown[+b.dataset.i]); });

  load("love", false);
})();
