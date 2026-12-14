/* Bible Adventures: journey map + glue for the world engine. */
(function () {
  const { $, esc, store, award, refreshStats } = VP;
  const AVATARS = ["🧒🏻", "👧🏽", "🧒🏿", "👦🏼", "👧🏾", "🧒🏽", "🦸", "🧙", "🦊", "🐻", "🦁", "🐼"];
  const done = () => store.get("worlds", {});
  let game = null, current = null;

  function avatar() { return store.get("avatar", AVATARS[0]); }

  function renderAvatars() {
    const box = $("#avatars");
    box.innerHTML = AVATARS.map((a) => `<button class="av ${a === avatar() ? "on" : ""}" role="radio" aria-checked="${a === avatar()}" aria-label="Explorer ${a}" data-a="${a}">${a}</button>`).join("");
    box.onclick = (e) => { const b = e.target.closest(".av"); if (!b) return; store.set("avatar", b.dataset.a); renderAvatars(); };
  }

  function renderJourney() {
    const d = done(), n = Object.keys(d).length;
    $("#journey").innerHTML = WORLDS.map((w, i) => {
      const ok = !!d[w.id];
      return `<button class="world ${ok ? "ok" : ""}" style="--c:${w.color}" data-id="${w.id}">
        <span class="w-num">${i + 1}</span>
        <span class="w-emoji" aria-hidden="true">${w.emoji}</span>
        <b>${esc(w.title)}</b>
        <span class="w-blurb">${esc(w.blurb)}</span>
        <span class="w-go">${ok ? "✅ Visit again" : "▶ Go!"}</span>
      </button>`;
    }).join("") + `<div class="journey-count" aria-live="polite">${n} of ${WORLDS.length} worlds visited</div>`;
    $("#journey").onclick = (e) => { const b = e.target.closest(".world"); if (b) start(b.dataset.id); };
  }

  function start(id) {
    const w = WORLDS.find((x) => x.id === id); if (!w) return;
    if (game) game.destroy();
    // fresh copies of mutable world entity state: re-create entity objects so replays start clean
    const fresh = { ...w, entities: (w.entities || []).map((e) => ({ ...e })), decor: (w.decor || []).map((d) => ({ ...d })) };
    current = w;
    $("#hub").hidden = true; $("#play").hidden = false; $("#finish").hidden = true; $("#dlg").hidden = true;
    $("#hudObj").textContent = "…"; $("#hudProg").hidden = true;
    history.replaceState(null, "", "?world=" + id);
    window.scrollTo({ top: 0 });
    game = Adventure.create({ root: $("#play"), world: fresh, avatar: avatar(), hooks: { onComplete } });
    $("#back").focus({ preventScroll: true });
  }

  function onComplete(w) {
    const d = done(); d[w.id] = Date.now(); store.set("worlds", d);
    award("journey"); if (Object.keys(d).length >= 3) award("traveler"); if (Object.keys(d).length >= WORLDS.length) award("worldwalker");
    const badge = { bethlehem: "shepherd", jordan: "river", galilee: "sailor", feeding: "sharer", zacchaeus: "friend", palm: "hosanna", easter: "easter" }[w.id];
    if (badge) award(badge);
    refreshStats();
  }

  function toMap() {
    if (game) { game.destroy(); game = null; }
    $("#play").hidden = true; $("#hub").hidden = false; history.replaceState(null, "", location.pathname);
    renderJourney();
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderAvatars(); renderJourney();
    $("#back").onclick = toMap; $("#fMap").onclick = toMap;
    $("#fNext").onclick = () => { const i = WORLDS.findIndex((x) => x.id === current.id); start(WORLDS[(i + 1) % WORLDS.length].id); };
    const q = new URLSearchParams(location.search).get("world");
    if (q && WORLDS.some((w) => w.id === q)) start(q);
    window.__adv = { start, get game() { return game; } };
  });
})();
