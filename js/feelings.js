(function () {
  const { $, esc, passage, speak, award, Versions } = VP;

  // Verse references are curated; the words come from the Bible version you pick.
  const FEELINGS = [
    { e: "😄", n: "Happy", c: "#ffe28a", msg: "Yay! Your joy is a gift.", refs: ["PSA.118.24", "1TH.5.16", "PSA.136.1"] },
    { e: "😢", n: "Sad", c: "#cdeaff", msg: "It's okay to cry. God is close to you.", refs: ["PSA.34.18", "MAT.11.28"] },
    { e: "😨", n: "Scared", c: "#e3d6ff", msg: "You are never alone, even when it's dark.", refs: ["ISA.41.10", "PSA.56.3", "JOS.1.9"] },
    { e: "😠", n: "Mad", c: "#ffd0cb", msg: "Take a deep breath. Kind words help.", refs: ["PRO.15.1", "EPH.4.32"] },
    { e: "😟", n: "Worried", c: "#d8f3e9", msg: "You can give your worries to God.", refs: ["1PE.5.7", "PSA.56.3"] },
    { e: "😴", n: "Tired", c: "#e8e4ff", msg: "Rest is good. Jesus gives rest.", refs: ["MAT.11.28", "PSA.119.105"] },
    { e: "🥺", n: "Lonely", c: "#ffdff0", msg: "God is with you, and so are your friends.", refs: ["DEU.31.6", "PRO.17.17", "ISA.41.10"] },
    { e: "🤩", n: "Excited", c: "#ffe0b8", msg: "Wow! Let's say thank you!", refs: ["PSA.136.1", "PSA.118.24", "PHP.4.13"] },
    { e: "😇", n: "Thankful", c: "#d1f7ea", msg: "A thankful heart is a happy heart.", refs: ["PSA.136.1", "1TH.5.16"] },
    { e: "💪", n: "Brave", c: "#ffd8c2", msg: "You can do hard things with God's help!", refs: ["JOS.1.9", "PHP.4.13", "DEU.31.6"] },
  ];
  const JAR = ["GEN.1.1", "JHN.3.16", "PSA.139.14", "MAT.5.16", "PSA.119.105", "LUK.6.31", "1CO.16.14", "MAT.19.14", "PRO.3.5", "1JN.4.19", "EPH.4.32", "PHP.4.13"];

  const feels = $("#feels"), answer = $("#answer"), slip = $("#slip");
  feels.innerHTML = FEELINGS.map((f, i) => `<button class="feel" style="--bg:${f.c}" data-i="${i}"><span class="big">${f.e}</span>${f.n}</button>`).join("");
  const pick = (a) => a[(Math.random() * a.length) | 0];

  function verseCard(p, extra = "") {
    return `<div class="${extra}">
      <p class="ref">${esc(p.reference)}</p>
      <p class="verse-text">“${esc(p.content)}”</p>
      <div class="row ${extra ? "center" : ""}" style="margin-top:1rem">
        <button class="btn small sky" data-say>🔊 Read to me</button>
        <a class="btn small mint" href="game.html?ref=${encodeURIComponent(p.id)}">⌨️ Learn it</a>
        <a class="btn small pink" href="studio.html?ref=${encodeURIComponent(p.id)}">🎨 Color it</a>
      </div></div>`;
  }

  feels.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-i]"); if (!b) return;
    const f = FEELINGS[+b.dataset.i];
    feels.querySelectorAll(".feel").forEach((x) => x.classList.toggle("on", x === b));
    answer.innerHTML = `<div class="loading">Finding a verse for you…</div>`;
    try {
      const p = await passage(pick(f.refs));
      answer.innerHTML = `<div class="card pop" style="--sh:${f.c}"><h2 style="font-size:1.8rem;margin-bottom:.8rem">${f.e} ${esc(f.msg)}</h2>${verseCard(p)}</div>`;
      $("[data-say]", answer).addEventListener("click", (ev) => speak(`${p.reference}. ${p.content}`, ev.currentTarget));
      award("feelings");
      answer.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (err) { answer.innerHTML = VP.errorHtml(err, "a verse"); }
  });

  $("#jar").addEventListener("click", async (ev) => {
    const jarEl = ev.currentTarget; jarEl.classList.remove("shake"); void jarEl.offsetWidth; jarEl.classList.add("shake");
    slip.innerHTML = `<div class="loading">Pulling out a slip…</div>`;
    try {
      const p = await passage(pick(JAR));
      slip.innerHTML = `<div class="slip pop">${verseCard(p, "c")}</div>`;
      $("[data-say]", slip).addEventListener("click", (ev) => speak(`${p.reference}. ${p.content}`, ev.currentTarget));
      award("jar");
    } catch (err) { slip.innerHTML = err.busy ? `<p class="muted">🐝 Lots of friends are here! Try the jar again in a few minutes.</p>` : `<p class="muted">The jar is stuck! Try again.</p>`; }
  });
})();
