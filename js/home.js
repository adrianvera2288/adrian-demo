(function () {
  const { $, esc, votd, passage, imageRecord, imgUrl, Versions, speak, openArt } = VP;

  const h = new Date().getHours();
  $("#greet").textContent = h < 12 ? "Good morning! ☀️" : h < 18 ? "Hi there! 👋" : "Good evening! 🌙";

  const box = $("#votd");

  async function load() {
    try {
      const v = await votd();
      const [p, rec] = await Promise.all([
        passage(v.passage_id),
        v.image_id ? imageRecord(v.image_id).catch(() => null) : null,
      ]);
      const ver = p.fallback ? Versions.list[0] : Versions.current();
      box.className = "card votd pop" + (rec ? " has-art" : "");
      box.innerHTML = `
        ${rec ? `<button class="art" style="padding:0;cursor:pointer" aria-label="Open the verse picture"><img src="${esc(imgUrl(rec, "card"))}" alt="Verse art for ${esc(p.reference)}" width="${rec.width}" height="${rec.height}"></button>` : ""}
        <div>
          <span class="label">Verse of the Day</span>
          <p class="verse-text">“${esc(p.content)}”</p>
          <p class="ref" style="margin-top:.8rem">${esc(p.reference)} <span class="tag">${esc(ver.abbr)}</span></p>
          <div class="row actions">
            <button class="btn sky" id="say">🔊 Read to me</button>
            <a class="btn mint" href="game.html?ref=${encodeURIComponent(v.passage_id)}">⌨️ Learn it</a>
            <a class="btn pink" href="search.html?q=${encodeURIComponent(p.content.split(/\s+/).slice(0, 4).join(" "))}">🔎 More like this</a>
          </div>
        </div>`;
      $("#say").addEventListener("click", (e) => speak(`${p.reference}. ${p.content}`, e.currentTarget));
      if (rec) $(".art", box).addEventListener("click", () => openArt(rec, p.reference));
    } catch (err) {
      console.error(err);
      box.className = "card votd";
      box.innerHTML = `<div class="empty" style="grid-column:1/-1"><div class="big">🌧️</div><h2>Oops! We couldn't get the verse.</h2><p class="muted">Check the internet and try again.</p><button class="btn" onclick="location.reload()">Try again</button></div>`;
    }
  }
  load();
})();
