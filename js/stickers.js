(function () {
  const { $, esc, STICKERS, store, totalStars, versesLearned, streak } = VP;

  function render() {
    const got = new Set(store.get("stickers", []));
    $("#stats").innerHTML = [
      ["⭐", totalStars(), "Stars", "#ffe28a"],
      ["📚", versesLearned(), "Verses learned", "#d1f7ea"],
      ["🔥", streak(), "Day streak", "#ffd8c2"],
      ["🏅", got.size + "/" + STICKERS.length, "Stickers", "#e3d6ff"],
    ].map(([e, n, l, c]) => `<div class="card stat" style="background:${c}"><div style="font-size:2rem">${e}</div><div class="n">${n}</div><div class="muted">${l}</div></div>`).join("");

    $("#book").innerHTML = STICKERS.map((s, i) => {
      const has = got.has(s.id);
      return `<div class="card sticker ${has ? "pop" : "locked"}" style="${has ? `transform:rotate(${i % 2 ? 2 : -2}deg)` : ""}">
        <div class="big" aria-hidden="true">${s.e}</div><h3>${esc(s.n)}</h3><p>${has ? "You got it! 🎉" : esc(s.h)}</p></div>`;
    }).join("");
  }
  render();

  $("#reset").addEventListener("click", () => {
    if (!confirm("Erase all stars and stickers on this device?")) return;
    ["stickers", "progress", "days", "worlds", "gallery", "studioDraft"].forEach((k) => localStorage.removeItem("vp_" + k));
    render(); VP.refreshStats();
  });
})();
