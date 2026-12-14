/* Verse Pals Art Studio: color and design art for a Bible verse. */
(function () {
  const { $, esc, passage, votd, store, award, toast, Versions } = VP;
  const { SCENES, suggest, patternSvg } = StudioScenes;
  const W = 800, H = 520, SCALE = 2;

  const VERSES = [
    ["JHN.3.16", "John 3:16"], ["PSA.56.3", "Psalm 56:3"], ["MAT.5.16", "Matthew 5:16"], ["PSA.119.105", "Psalm 119:105"], ["1JN.4.19", "1 John 4:19"],
    ["GEN.1.1", "Genesis 1:1"], ["PHP.4.13", "Philippians 4:13"], ["PSA.118.24", "Psalm 118:24"], ["EPH.4.32", "Ephesians 4:32"], ["PRO.17.17", "Proverbs 17:17"],
    ["1PE.5.7", "1 Peter 5:7"], ["ISA.41.10", "Isaiah 41:10"], ["JOS.1.9", "Joshua 1:9"], ["PSA.139.14", "Psalm 139:14"], ["MAT.11.28", "Matthew 11:28"],
    ["1TH.5.16", "1 Thessalonians 5:16"], ["1CO.16.14", "1 Corinthians 16:14"], ["PSA.136.1", "Psalm 136:1"], ["MAT.19.14", "Matthew 19:14"], ["LUK.6.31", "Luke 6:31"],
  ];
  const MOODS = {
    "☀️ Sunny": ["#ff6f61", "#ff9f43", "#ffc83d", "#ffe28a", "#ff8fc7", "#ffb3a7", "#d1493f", "#f4a261", "#e9c46a", "#b5651d", "#ffffff", "#1d2540"],
    "🌊 Ocean": ["#0b3c5d", "#1d6fa5", "#4cb5ff", "#a5e1ff", "#2fd6a3", "#7fe3c8", "#1b998b", "#bde0fe", "#90e0ef", "#5e60ce", "#ffffff", "#1d2540"],
    "🌿 Garden": ["#2d6a4f", "#52b788", "#95d5b2", "#d8f3dc", "#ffb703", "#ff8fc7", "#9b6bff", "#c3a6ff", "#ffd6e0", "#fefae0", "#ffffff", "#1d2540"],
    "🌙 Night": ["#0b1033", "#1b1f5e", "#3a2e8c", "#6a4fc7", "#9b6bff", "#ffe28a", "#ffc83d", "#fff3b0", "#c3a6ff", "#3b3b4f", "#ffffff", "#1d2540"],
    "🌈 Rainbow": ["#ff4d4d", "#ff9f1c", "#ffe14d", "#4cd964", "#2fd6a3", "#4cb5ff", "#3b5bdb", "#9b6bff", "#ff8fc7", "#8d5524", "#ffffff", "#1d2540"],
    "🪵 Earth": ["#8d5524", "#c68642", "#e0ac69", "#f1c27d", "#ffdbac", "#6b705c", "#a5a58d", "#b7b7a4", "#ddbea9", "#cb997e", "#ffffff", "#1d2540"],
  };
  const PATTERNS = [["solid", "Solid"], ["stripes", "Stripes"], ["dots", "Dots"], ["waves", "Waves"], ["stars", "Stars"], ["checks", "Checks"]];
  const STAMPS = ["⭐", "❤️", "🌈", "🕊️", "🦋", "🌸", "🐑", "☁️", "✨", "🌟", "🙏", "🐟", "☀️", "🍞", "⛵", "🕯️", "🌳", "🎵"];
  const BANNER_BG = ["#fff8e1", "#ffe0f0", "#d8efff", "#d1f7ea", "#e7dcff", "#ffffff", "#1d2540"];
  const BANNER_FG = ["#1d2540", "#b4586d", "#1d6fa5", "#2d6a4f", "#6a4fc7", "#ffffff", "#ff6f61"];
  const STEPS = [
    ["1", "Pick", "Choose your verse and a scene. Close your eyes: what picture does this verse put in your mind?", null],
    ["2", "Big colors", "Color the biggest shapes first, like the sky, hills and water. Pick a palette that matches the feeling of your verse.", "bucket"],
    ["3", "Details", "Now the small parts! Try a pattern like stripes, dots or waves on something special.", "bucket"],
    ["4", "Make it yours", "Add your own drawing: a path, birds, stars, a smiling sun. Use the brush and stamps. Anything goes!", "brush"],
    ["5", "Your words", "Style your verse label and sign your name, just like a real artist.", null],
    ["6", "Show it off", "Save your masterpiece in My Gallery, or download it to share and print.", null],
  ];
  const CHALLENGES = [
    "Use only warm colors (reds, oranges, yellows) for the whole picture!", "Make the sky look like a sunset with at least 3 colors.", "Hide 3 little hearts somewhere in your picture.",
    "Give the sun a happy face.", "Put a pattern on the biggest shape.", "Draw a path that leads to the middle of your picture.", "Use just 3 colors, but make them count!",
    "Add a rainbow stroke somewhere unexpected.", "Color everything the way it would look at night.", "Make every shape a different color.", "Add 5 stars with the stamp tool.",
    "Use cool colors (blues, greens, purples) to make it feel calm.",
  ];

  const S = {
    scene: "shepherd", ref: null, reference: "", text: "", ver: "BSB",
    ops: [], redo: [], fills: {}, tool: "bucket", color: "#ff6f61", size: 10, pattern: "solid", stamp: "⭐", mood: Object.keys(MOODS)[0],
    banner: { bg: "#fff8e1", fg: "#1d2540", font: "round", frame: "solid" }, artist: "", step: 0,
  };

  const svg = $("#scene"), cv = $("#draw"), ctx = cv.getContext("2d");
  let defs, tipIdx = 0, lastChallenge = -1;

  /* ---------- Scene ---------- */
  const sceneOf = (id) => SCENES.find((s) => s.id === id) || SCENES[0];
  function renderScene() {
    const sc = sceneOf(S.scene);
    const regions = sc.regions.map((r) => {
      const a = Object.entries(r.a).map(([k, v]) => `${k}="${v}"`).join(" ");
      return `<${r.tag} data-r="${r.id}" ${a} ${r.rot ? `transform="${r.rot}"` : ""} fill="#ffffff" stroke="#1d2540" stroke-width="3" stroke-linejoin="round"><title>${esc(r.name)}</title></${r.tag}>`;
    }).join("");
    const lines = (sc.lines || []).map((l) => `<path d="${l.d}" fill="none" stroke="#1d2540" stroke-width="${l.w || 3}" stroke-linecap="round" pointer-events="none"/>`).join("");
    svg.innerHTML = `<defs id="defs"></defs>${regions}${lines}`;
    defs = svg.querySelector("#defs");
    applyFills();
  }
  const patId = (p, c) => `pt-${p}-${c.slice(1)}`;
  function fillValue(v) {
    if (!v) return "#ffffff";
    if (v.p === "solid") return v.c;
    const id = patId(v.p, v.c);
    if (!defs.querySelector("#" + id)) defs.insertAdjacentHTML("beforeend", patternSvg(id, v.p, v.c));
    return `url(#${id})`;
  }
  function applyFills() {
    svg.querySelectorAll("[data-r]").forEach((el) => el.setAttribute("fill", fillValue(S.fills[el.dataset.r])));
  }

  /* ---------- Canvas drawing ---------- */
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  function drawSeg(c, op, a, b, i) {
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]);
    c.strokeStyle = op.rainbow ? `hsl(${(op.h0 + i * 7) % 360} 90% 55%)` : op.color;
    c.stroke();
  }
  function drawOp(c, op) {
    c.save();
    if (op.t === "stroke") {
      c.globalCompositeOperation = op.erase ? "destination-out" : "source-over";
      c.lineCap = c.lineJoin = "round"; c.lineWidth = op.size; c.fillStyle = op.rainbow ? `hsl(${op.h0} 90% 55%)` : op.color;
      if (op.pts.length === 1) { c.beginPath(); c.arc(op.pts[0][0], op.pts[0][1], op.size / 2, 0, Math.PI * 2); c.fill(); }
      for (let i = 1; i < op.pts.length; i++) drawSeg(c, op, op.pts[i - 1], op.pts[i], i);
    } else if (op.t === "stamp") {
      c.font = `${op.size}px ${EMOJI_FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(op.e, op.x, op.y);
    }
    c.restore();
  }
  function replay() {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); ctx.clearRect(0, 0, W, H);
    S.ops.forEach((op) => drawOp(ctx, op));
  }

  /* ---------- State from ops ---------- */
  function rebuild() {
    S.fills = {};
    S.ops.forEach((op) => { if (op.t === "fill") S.fills[op.id] = { c: op.c, p: op.p }; });
    applyFills(); replay(); updateUsed(); saveDraftSoon();
    $("#undo").disabled = !S.ops.length; $("#redo").disabled = !S.redo.length;
  }
  function usedColors() {
    const s = new Set();
    S.ops.forEach((op) => { if (op.t === "fill") s.add(op.c); else if (op.t === "stroke" && !op.erase && !op.rainbow) s.add(op.color); });
    return s;
  }
  function updateUsed() {
    const n = usedColors().size;
    $("#used").textContent = `${n} color${n === 1 ? "" : "s"} used`;
    if (n >= 8) award("colors8");
  }
  function push(op) { S.ops.push(op); S.redo = []; rebuild(); }

  /* ---------- Pointer input ---------- */
  const pt = (e) => { const r = cv.getBoundingClientRect(); return [+(((e.clientX - r.left) * W) / r.width).toFixed(1), +(((e.clientY - r.top) * H) / r.height).toFixed(1)]; };
  let cur = null;
  function setToolPointer() { cv.style.pointerEvents = ["bucket", "pick"].includes(S.tool) ? "none" : "auto"; }
  cv.addEventListener("pointerdown", (e) => {
    e.preventDefault(); cv.setPointerCapture(e.pointerId);
    const p = pt(e);
    if (S.tool === "stamp") { const op = { t: "stamp", e: S.stamp, x: p[0], y: p[1], size: 28 + S.size * 2 }; push(op); return; }
    cur = { t: "stroke", pts: [p], color: S.color, size: S.tool === "eraser" ? S.size * 1.6 : S.size, erase: S.tool === "eraser", rainbow: S.tool === "rainbow", h0: Math.floor(Math.random() * 360) };
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); drawOp(ctx, cur);
  });
  cv.addEventListener("pointermove", (e) => {
    if (!cur) return;
    const p = pt(e), last = cur.pts[cur.pts.length - 1];
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 2.5) return;
    cur.pts.push(p);
    ctx.save(); ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.globalCompositeOperation = cur.erase ? "destination-out" : "source-over"; ctx.lineCap = "round"; ctx.lineWidth = cur.size;
    drawSeg(ctx, cur, last, p, cur.pts.length - 1); ctx.restore();
  });
  const endStroke = () => { if (!cur) return; const op = cur; cur = null; push(op); };
  cv.addEventListener("pointerup", endStroke); cv.addEventListener("pointercancel", endStroke);

  svg.addEventListener("pointerdown", (e) => {
    const el = e.target.closest("[data-r]"); if (!el) return;
    if (S.tool === "bucket") push({ t: "fill", id: el.dataset.r, c: S.color, p: S.pattern });
    else if (S.tool === "pick") { const f = S.fills[el.dataset.r]; setColor(f ? f.c : "#ffffff"); toast("💧", "Color picked!"); }
  });

  /* ---------- Tools / palette UI ---------- */
  function setTool(t) {
    S.tool = t; setToolPointer();
    document.querySelectorAll("#tools .tool").forEach((b) => { const on = b.dataset.tool === t; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $("#stamps").hidden = t !== "stamp";
    $("#stage").dataset.tool = t;
  }
  function setColor(c) {
    S.color = c; $("#custom").value = c;
    document.querySelectorAll("#swatches .sw").forEach((b) => b.classList.toggle("on", b.dataset.c === c));
    if (["eraser", "pick"].includes(S.tool)) setTool(S.tool === "pick" ? "bucket" : "brush");
  }
  function renderMoods() {
    $("#moods").innerHTML = Object.keys(MOODS).map((m) => `<button class="pill ${m === S.mood ? "on" : ""}" data-m="${esc(m)}">${m}</button>`).join("");
    $("#swatches").innerHTML = MOODS[S.mood].map((c) => `<button class="sw ${c === S.color ? "on" : ""}" data-c="${c}" style="background:${c}" aria-label="Color ${c}"></button>`).join("");
  }
  function renderPatterns() {
    $("#pats").innerHTML = PATTERNS.map(([k, n]) => {
      const swatch = k === "solid" ? `<span style="background:${S.color}"></span>` : `<svg viewBox="0 0 28 28" width="34" height="34"><defs>${patternSvg("pp-" + k, k, S.color)}</defs><rect width="28" height="28" fill="url(#pp-${k})" rx="5"/></svg>`;
      return `<button class="pat ${k === S.pattern ? "on" : ""}" data-p="${k}" aria-label="${n}" title="${n}">${swatch}</button>`;
    }).join("");
  }
  function renderScenes() {
    $("#sceneBtns").innerHTML = SCENES.map((s) => `<button class="scene-b ${s.id === S.scene ? "on" : ""}" data-s="${s.id}" aria-pressed="${s.id === S.scene}"><span>${s.emoji}</span>${esc(s.name)}</button>`).join("");
  }
  function renderBannerSwatches() {
    $("#bgSw").innerHTML = BANNER_BG.map((c) => `<button class="sw ${c === S.banner.bg ? "on" : ""}" data-bg="${c}" style="background:${c}" aria-label="Paper ${c}"></button>`).join("");
    $("#fgSw").innerHTML = BANNER_FG.map((c) => `<button class="sw ${c === S.banner.fg ? "on" : ""}" data-fg="${c}" style="background:${c}" aria-label="Letters ${c}"></button>`).join("");
  }
  function renderStamps() { $("#stamps").innerHTML = STAMPS.map((s) => `<button class="stamp ${s === S.stamp ? "on" : ""}" data-e="${s}" aria-label="Stamp ${s}">${s}</button>`).join(""); }

  /* ---------- Banner ---------- */
  function renderBanner() {
    const b = $("#banner"), bs = S.banner;
    b.style.background = bs.bg; b.style.color = bs.fg;
    b.dataset.font = bs.font; b.dataset.frame = bs.frame; b.style.borderColor = bs.fg;
    $("#bText").textContent = S.text ? `“${S.text}”` : "Pick a verse to see it here.";
    $("#bRef").textContent = S.reference ? `${S.reference} · ${S.ver}` : "";
    $("#bArtist").textContent = S.artist ? `Art by ${S.artist}` : "";
  }

  /* ---------- Tips, steps, challenges ---------- */
  function say(t) { $("#tip").textContent = t; }
  function renderSteps() {
    $("#steps").innerHTML = STEPS.map((s, i) => `<li><button class="step ${i === S.step ? "on" : ""} ${i < S.step ? "done" : ""}" data-i="${i}" aria-current="${i === S.step ? "step" : "false"}"><b>${i < S.step ? "✓" : s[0]}</b><span>${s[1]}</span></button></li>`).join("");
  }
  function goStep(i) {
    S.step = Math.max(0, Math.min(STEPS.length - 1, i)); renderSteps();
    const [, , text, tool] = STEPS[S.step]; if (tool) setTool(tool);
    say(text);
    $("#nextStep").textContent = S.step === STEPS.length - 1 ? "🎉 All done!" : "Next step ▶";
  }
  function sceneTip() { const t = sceneOf(S.scene).tips; tipIdx = (tipIdx + 1) % t.length; say(t[tipIdx]); }
  function challenge() {
    let i; do { i = Math.floor(Math.random() * CHALLENGES.length); } while (i === lastChallenge && CHALLENGES.length > 1);
    lastChallenge = i; say("🎲 Challenge: " + CHALLENGES[i]);
  }

  /* ---------- Verse ---------- */
  async function loadVerse(ref, { keepScene } = {}) {
    S.ref = ref; S.text = ""; S.reference = ""; $("#bText").textContent = "Loading your verse…"; $("#bRef").textContent = "";
    try {
      const p = await passage(ref);
      if (S.ref !== ref) return;
      S.text = p.content; S.reference = p.reference; S.ver = p.fallback ? "BSB" : Versions.current().abbr;
      const want = suggest(ref, p.content);
      if (!keepScene && !S.ops.length) { S.scene = want; renderScene(); renderScenes(); say(`Brushie picked "${sceneOf(want).name}" for this verse. Want a different one? Tap any scene!`); }
      else if (want !== S.scene) say(`Idea: the "${sceneOf(want).name}" scene could fit this verse well.`);
    } catch (err) {
      S.text = ""; $("#bText").textContent = err.busy ? "The verse is taking a nap (lots of friends are here). Try picking it again in a few minutes." : "We couldn't load that verse. Try another one!";
    }
    renderBanner(); saveDraftSoon();
  }

  /* ---------- Export & gallery ---------- */
  function wrap(c, text, maxW) {
    const words = text.split(/\s+/), lines = []; let line = "";
    words.forEach((w) => { const t = line ? line + " " + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line); return lines;
  }
  async function compose() {
    const clone = svg.cloneNode(true); clone.setAttribute("xmlns", "http://www.w3.org/2000/svg"); clone.setAttribute("width", W * SCALE); clone.setAttribute("height", H * SCALE);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" }));
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const bs = S.banner, script = bs.font === "script", fs = script ? 76 : 58, lh = fs * 1.25, padX = 90;
    const tmp = document.createElement("canvas").getContext("2d");
    const family = script ? '"Great Vibes", cursive' : 'Fredoka, "Nunito", sans-serif';
    tmp.font = `${script ? "400" : "600"} ${fs}px ${family}`;
    const text = S.text ? `“${S.text}”` : "";
    const lines = text ? wrap(tmp, text, W * SCALE - padX * 2) : [];
    const bh = Math.max(260, 70 + fs * 0.8 + lines.length * lh + (S.artist ? 130 : 80));
    const out = document.createElement("canvas"); out.width = W * SCALE; out.height = H * SCALE + bh;
    const c = out.getContext("2d");
    c.drawImage(img, 0, 0, W * SCALE, H * SCALE); URL.revokeObjectURL(url);
    c.drawImage(cv, 0, 0);
    c.fillStyle = bs.bg; c.fillRect(0, H * SCALE, out.width, bh);
    c.fillStyle = bs.fg; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.font = `${script ? "400" : "600"} ${fs}px ${family}`;
    let y = H * SCALE + 70 + fs * 0.8; lines.forEach((l) => { c.fillText(l, out.width / 2, y); y += lh; });
    c.font = `600 40px Fredoka, "Nunito", sans-serif`; c.fillText(S.reference ? `${S.reference} · ${S.ver}` : "", out.width / 2, y + 20);
    if (S.artist) { c.font = `600 34px Fredoka, "Nunito", sans-serif`; c.globalAlpha = 0.8; c.fillText(`Art by ${S.artist}`, out.width / 2, y + 70); c.globalAlpha = 1; }
    if (bs.frame !== "none") {
      c.strokeStyle = bs.fg; c.lineWidth = 12; c.setLineDash(bs.frame === "dashed" ? [40, 24] : bs.frame === "dotted" ? [2, 26] : []); c.lineCap = "round";
      c.strokeRect(14, H * SCALE + 14, out.width - 28, bh - 28);
    }
    c.setLineDash([]); c.strokeStyle = "#1d2540"; c.lineWidth = 8; c.strokeRect(4, 4, out.width - 8, out.height - 8);
    return out;
  }
  const slug = () => (S.reference || "my-art").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  async function download() {
    try {
      const out = await compose();
      const blob = await new Promise((r) => out.toBlob(r, "image/png"));
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `verse-pals-${slug()}.png`; document.body.appendChild(a); a.click(); a.remove();
      award("painter"); toast("⬇️", "Your picture is downloading!");
    } catch (e) { console.error(e); toast("😕", "Couldn't make the picture. Try again!"); }
  }
  const gal = () => store.get("gallery", []);
  async function save() {
    try {
      const out = await compose();
      const th = document.createElement("canvas"); th.width = 480; th.height = Math.round(480 * out.height / out.width);
      th.getContext("2d").drawImage(out, 0, 0, th.width, th.height);
      const item = { id: Date.now(), scene: S.scene, ref: S.ref, reference: S.reference, text: S.text, ver: S.ver, ops: S.ops, banner: S.banner, artist: S.artist, thumb: th.toDataURL("image/jpeg", 0.82) };
      let list = [item, ...gal().filter((g) => g.id !== S.galleryId)].slice(0, 12);
      for (;;) { try { localStorage.setItem("vp_gallery", JSON.stringify(list)); break; } catch { if (list.length <= 1) { toast("😕", "Your gallery is full. Delete a picture first."); return; } list = list.slice(0, -1); } }
      S.galleryId = item.id; award("painter"); toast("💾", "Saved to My Gallery!"); renderGallery(); goStep(5);
    } catch (e) { console.error(e); toast("😕", "Couldn't save. Try again!"); }
  }
  function renderGallery() {
    const list = gal(), el = $("#gallery");
    if (!list.length) { el.innerHTML = `<div class="empty" style="grid-column:1/-1"><div class="big">🖼️</div><p class="muted">Your saved art will show up here.</p></div>`; return; }
    el.innerHTML = list.map((g) => `<figure class="g-item card pop" style="--sh:var(--pink)"><img src="${g.thumb}" alt="Saved art: ${esc(g.reference || "my art")}"><figcaption><b>${esc(g.reference || "My art")}</b>${g.artist ? `<span class="muted"> by ${esc(g.artist)}</span>` : ""}
      <div class="row" style="margin-top:.5rem"><button class="btn small mint" data-open="${g.id}">✏️ Keep painting</button><button class="btn small white" data-del="${g.id}" aria-label="Delete">🗑️</button></div></figcaption></figure>`).join("");
  }
  $("#gallery").addEventListener("click", (e) => {
    const o = e.target.closest("[data-open]"), d = e.target.closest("[data-del]");
    if (o) {
      const g = gal().find((x) => x.id === +o.dataset.open); if (!g) return;
      Object.assign(S, { scene: g.scene, ref: g.ref, reference: g.reference, text: g.text, ver: g.ver, ops: g.ops || [], redo: [], banner: g.banner, artist: g.artist || "", galleryId: g.id });
      renderAll(); window.scrollTo({ top: 0, behavior: "smooth" }); say("Welcome back! Keep painting your masterpiece.");
    } else if (d && confirm("Delete this picture?")) { localStorage.setItem("vp_gallery", JSON.stringify(gal().filter((x) => x.id !== +d.dataset.del))); renderGallery(); }
  });

  /* ---------- Draft autosave ---------- */
  let draftT;
  function saveDraftSoon() { clearTimeout(draftT); draftT = setTimeout(() => { try { store.set("studioDraft", { scene: S.scene, ref: S.ref, ops: S.ops, banner: S.banner, artist: S.artist, galleryId: S.galleryId }); } catch { /* too big */ } }, 700); }

  /* ---------- Wire up ---------- */
  function renderAll() {
    renderScene(); renderScenes(); renderMoods(); renderPatterns(); renderStamps(); renderBannerSwatches(); renderBanner(); renderSteps();
    $("#fontSel").value = S.banner.font; $("#frameSel").value = S.banner.frame; $("#artist").value = S.artist;
    setTool(S.tool); rebuild();
    if (S.ref && ![...$("#verseSel").options].some((o) => o.value === S.ref)) $("#verseSel").insertAdjacentHTML("afterbegin", `<option value="${esc(S.ref)}">${esc(S.reference || S.ref)}</option>`);
    if (S.ref) $("#verseSel").value = S.ref;
  }
  $("#tools").addEventListener("click", (e) => { const b = e.target.closest("[data-tool]"); if (b) setTool(b.dataset.tool); });
  $("#size").addEventListener("input", (e) => (S.size = +e.target.value));
  $("#moods").addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) { S.mood = b.dataset.m; renderMoods(); } });
  $("#swatches").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) { setColor(b.dataset.c); renderPatterns(); } });
  $("#custom").addEventListener("input", (e) => { setColor(e.target.value); renderPatterns(); });
  $("#pats").addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (b) { S.pattern = b.dataset.p; setTool("bucket"); renderPatterns(); } });
  $("#stamps").addEventListener("click", (e) => { const b = e.target.closest("[data-e]"); if (b) { S.stamp = b.dataset.e; renderStamps(); } });
  $("#sceneBtns").addEventListener("click", (e) => {
    const b = e.target.closest("[data-s]"); if (!b || b.dataset.s === S.scene) return;
    S.scene = b.dataset.s; renderScene(); renderScenes(); sceneTip(); saveDraftSoon();
  });
  $("#bgSw").addEventListener("click", (e) => { const b = e.target.closest("[data-bg]"); if (b) { S.banner.bg = b.dataset.bg; if (S.banner.bg === "#1d2540" && S.banner.fg === "#1d2540") S.banner.fg = "#ffffff"; renderBannerSwatches(); renderBanner(); saveDraftSoon(); } });
  $("#fgSw").addEventListener("click", (e) => { const b = e.target.closest("[data-fg]"); if (b) { S.banner.fg = b.dataset.fg; renderBannerSwatches(); renderBanner(); saveDraftSoon(); } });
  $("#fontSel").addEventListener("change", (e) => { S.banner.font = e.target.value; renderBanner(); saveDraftSoon(); });
  $("#frameSel").addEventListener("change", (e) => { S.banner.frame = e.target.value; renderBanner(); saveDraftSoon(); });
  $("#artist").addEventListener("input", (e) => { S.artist = e.target.value.trim(); renderBanner(); saveDraftSoon(); });
  $("#verseSel").addEventListener("change", (e) => loadVerse(e.target.value));
  $("#undo").addEventListener("click", () => { const op = S.ops.pop(); if (op) { S.redo.push(op); rebuild(); } });
  $("#redo").addEventListener("click", () => { const op = S.redo.pop(); if (op) { S.ops.push(op); rebuild(); } });
  $("#clear").addEventListener("click", () => { if (S.ops.length && !confirm("Start over with a clean page?")) return; S.ops = []; S.redo = []; S.galleryId = null; rebuild(); say("Fresh page! What will you create this time?"); });
  $("#save").addEventListener("click", save); $("#download").addEventListener("click", download);
  $("#steps").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) goStep(+b.dataset.i); });
  $("#nextStep").addEventListener("click", () => goStep(S.step + 1));
  $("#nextTip").addEventListener("click", sceneTip); $("#challenge").addEventListener("click", challenge);
  document.addEventListener("keydown", (e) => {
    if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); $(e.shiftKey ? "#redo" : "#undo").click(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); $("#redo").click(); }
  });

  /* ---------- Start ---------- */
  async function start() {
    const sel = $("#verseSel");
    sel.innerHTML = VERSES.map(([r, n]) => `<option value="${r}">${n}</option>`).join("");
    const param = new URLSearchParams(location.search).get("ref");
    const draft = !param && store.get("studioDraft", null);
    renderMoods(); renderPatterns(); renderStamps(); renderBannerSwatches(); renderScenes(); renderSteps(); renderGallery(); setTool("bucket"); renderScene(); renderBanner(); rebuild();
    goStep(0);
    if (draft) { Object.assign(S, { scene: draft.scene || S.scene, ops: draft.ops || [], banner: draft.banner || S.banner, artist: draft.artist || "", galleryId: draft.galleryId }); renderAll(); }
    // Today's verse (optional extra choice at the top)
    votd().then((v) => { if (!VERSES.some(([r]) => r === v.passage_id)) sel.insertAdjacentHTML("afterbegin", `<option value="${v.passage_id}">☀️ Today's verse</option>`); }).catch(() => {});
    const ref = param || (draft && draft.ref) || "JHN.3.16";
    if (![...sel.options].some((o) => o.value === ref)) sel.insertAdjacentHTML("afterbegin", `<option value="${esc(ref)}">${esc(ref)}</option>`);
    sel.value = ref;
    await loadVerse(ref, { keepScene: !!draft });
  }
  window.__studio = { S, rebuild }; // for testing
  start();
})();
