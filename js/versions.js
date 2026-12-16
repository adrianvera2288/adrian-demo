(function () {
  const { $, esc, api, Versions, store, award, toast, refreshStats } = VP;
  const list = $("#list");
  const SAMPLE = "JHN.3.16";

  function card(v, sample, locked) {
    const on = v.id === Versions.currentId();
    return `<article class="card ver ${on ? "on" : ""} pop" data-id="${v.id}">
      <div class="row" style="justify-content:space-between"><h3>${esc(v.name)}</h3><span class="tag" style="background:var(--sun)">${esc(v.abbr)}</span></div>
      <p class="muted">${esc(v.blurb)}</p>${v.by ? `<p class="muted" style="margin:0;font-size:.85rem">From ${esc(v.by)}</p>` : ""}
      <p class="sample ${locked ? "lock" : ""}">${locked ? "🔒 This Bible isn't ready yet." : "“" + esc(sample) + "”"}</p>
      <button class="btn ${on ? "mint" : ""}" data-pick="${v.id}" ${locked ? "disabled" : ""}>${on ? "✅ Using this one" : "Use this Bible"}</button>
    </article>`;
  }

  async function load() {
    list.innerHTML = `<div class="loading" style="grid-column:1/-1">Opening the Bibles…</div>`;
    const results = await Promise.all(Versions.list.map(async (v) => {
      try { const p = await api(`/bibles/${v.id}/passages/${SAMPLE}`); return [v, p.content, false]; }
      catch (e) { return [v, e.busy ? "🐝 Busy right now. Try again in a few minutes." : "", !e.busy]; } // 403/404: license not accepted for this app yet
    }));
    list.innerHTML = results.map((r) => card(...r)).join("");
    list.onclick = (e) => {
      const b = e.target.closest("[data-pick]"); if (!b) return;
      const id = +b.dataset.pick, v = Versions.list.find((x) => x.id === id);
      const changed = id !== Versions.currentId();
      Versions.set(id); refreshStats();
      list.innerHTML = results.map((r) => card(...r)).join("");
      if (changed) { toast("📖", `Now reading the ${v.abbr}!`); award("explorer"); }
    };
  }
  load();
})();
