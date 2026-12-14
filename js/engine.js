/* Verse Pals Adventure engine: a small top-down world you walk around in.
   Worlds (js/worlds.js) are data + an async story script. Scripture text comes from the Bible API. */
(function () {
  const VW = 800, VH = 500;
  const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  /* ---- Jesus is drawn as a gentle, faceless figure in a white robe with a soft golden glow ---- */
  function drawJesus(c, x, y, s = 1, pose = "stand", t = 0) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const glow = c.createRadialGradient(0, -34, 4, 0, -34, 60 + Math.sin(t * 2) * 3);
    glow.addColorStop(0, "rgba(255,236,150,.85)"); glow.addColorStop(1, "rgba(255,236,150,0)");
    c.fillStyle = glow; c.beginPath(); c.arc(0, -34, 66, 0, Math.PI * 2); c.fill();
    if (pose === "sleep") c.rotate(-Math.PI / 2.4), c.translate(-14, -6);
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(0, 4, 24, 7, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fdfdf7"; c.strokeStyle = "#1d2540"; c.lineWidth = 2.5; c.lineJoin = "round";
    c.beginPath(); c.moveTo(-14, -48); c.lineTo(14, -48); c.lineTo(24, 0); c.lineTo(-24, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#6a8fd8"; c.fillRect(-13, -30, 26, 5); c.strokeRect(-13, -30, 26, 5);
    c.fillStyle = "#c68a5b"; c.beginPath(); c.arc(0, -60, 13, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = "#4a2f1d"; c.beginPath(); c.arc(0, -63, 13.5, Math.PI * 1.02, Math.PI * 1.98); c.fill();
    c.strokeStyle = "rgba(255,214,90,.95)"; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -80, 14, 4, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  function create({ root, world, avatar, hooks = {} }) {
    const $ = (s) => root.querySelector(s);
    const canvas = $("#cv"), ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = VW * dpr; canvas.height = VH * dpr;
    const W = world.W, H = world.H;

    const g = {
      world, W, H, t: 0, state: {}, counts: {}, dialogOpen: false, finished: false, destroyed: false, busy: false,
      player: { x: world.start.x, y: world.start.y, face: 1, walk: 0 },
      cam: { x: 0, y: 0 }, target: null, ents: [], waiters: [], shake: 0, avatar,
    };
    const keys = new Set(); const dpad = { x: 0, y: 0 };

    /* ---------- entities ---------- */
    (world.decor || []).forEach((d, i) => g.ents.push({ id: "decor" + i, deco: true, size: 46, ...d, visible: true }));
    (world.entities || []).forEach((e) => g.ents.push({ size: 46, r: 56, visible: true, ...e }));
    g.ent = (id) => g.ents.find((e) => e.id === id);
    g.show = (...ids) => ids.forEach((id) => { const e = g.ent(id); if (e) e.visible = true; });
    g.hide = (...ids) => ids.forEach((id) => { const e = g.ent(id); if (e) e.visible = false; });
    g.inc = (k, n = 1) => (g.counts[k] = (g.counts[k] || 0) + n);
    g.count = (k) => g.counts[k] || 0;
    g.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    g.until = (fn) => new Promise((res) => g.waiters.push({ fn, res }));
    g.walkNpc = (id, x, y, speed = 90) => new Promise((res) => { const e = g.ent(id); e.walkTo = { x, y, speed, res }; });
    g.inRect = (e, r) => e.x > r.x && e.x < r.x + r.w && e.y > r.y && e.y < r.y + r.h;
    g.flash = (text) => { const f = $("#flash"); f.textContent = text; f.classList.add("show"); clearTimeout(g._ft); g._ft = setTimeout(() => f.classList.remove("show"), 1800); };
    g.objective = (text, progress) => { $("#hudObj").textContent = text; const p = $("#hudProg"); if (progress) { p.hidden = false; p.firstElementChild.style.width = (progress[0] / progress[1] * 100) + "%"; p.setAttribute("aria-valuenow", progress[0]); p.setAttribute("aria-valuemax", progress[1]); } else p.hidden = true; };
    g.bump = () => { g.shake = 0.4; };

    /* ---------- dialog ---------- */
    const dlg = $("#dlg");
    function showDialog({ who, emoji, text, ref, buttons }) {
      g.dialogOpen = true; g.target = null;
      $("#dWho").innerHTML = `<span class="d-emoji">${emoji || "🏮"}</span> ${who ? VP.esc(who) : "Lumi the Lantern"}`;
      $("#dTxt").textContent = text || "";
      const sc = $("#dScroll"); sc.hidden = !ref; let scrollText = "";
      if (ref) {
        $("#dScrollTxt").textContent = "Opening the scroll…"; $("#dRef").textContent = "📜 " + ref.replace(/\./g, " ").replace(/^(\w+) (\d+) /, "$1 $2:");
        VP.passage(ref).then((p) => {
          scrollText = p.content; $("#dRef").textContent = "📜 " + p.reference; $("#dScrollTxt").textContent = "“" + p.content + "”"; $("#dVer").textContent = p.fallback ? "BSB" : VP.Versions.current().abbr;
        }).catch((err) => { $("#dScrollTxt").textContent = err.busy ? "The scroll is stuck because lots of friends are here. You can keep going and read it later!" : "We couldn't open this scroll right now. You can keep going!"; $("#dVer").textContent = ""; });
      }
      const bx = $("#dBtns"); bx.innerHTML = "";
      const say = $("#dRead"); say.onclick = () => VP.speak(`${$("#dTxt").textContent}. ${scrollText ? $("#dRef").textContent.replace("📜", "") + ". " + scrollText : ""}`, say);
      buttons.forEach((b, i) => {
        const el = document.createElement("button"); el.className = "btn " + (b.cls || (buttons.length > 1 ? "white" : "mint")); el.textContent = b.label;
        el.onclick = () => { if (window.speechSynthesis) speechSynthesis.cancel(); dlg.hidden = true; g.dialogOpen = false; b.cb && b.cb(i); }; bx.appendChild(el);
      });
      dlg.hidden = false; (bx.firstElementChild || say).focus({ preventScroll: true });
    }
    g.say = (who, text, o = {}) => new Promise((res) => showDialog({ who, text, emoji: o.emoji, ref: o.ref, buttons: [{ label: o.button || "Next ▶", cb: res }] }));
    g.choose = (who, text, options, o = {}) => new Promise((res) => showDialog({ who, text, emoji: o.emoji, ref: o.ref, buttons: options.map((op) => ({ label: op.label, cb: async (i) => { if (op.reply) await g.say(o.replyWho || who, op.reply, { emoji: o.replyEmoji || o.emoji }); res(i); } })) }));

    /* ---------- input ---------- */
    const moveKeys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
    const onKey = (e) => {
      if (g.destroyed || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (e.type === "keydown") {
        if (moveKeys[k]) { keys.add(k); g.target = null; if (!g.dialogOpen) e.preventDefault(); }
        else if ((k === " " || k === "e" || k === "Enter") && !g.dialogOpen && !g.finished) { e.preventDefault(); interact(); }
      } else keys.delete(k);
    };
    document.addEventListener("keydown", onKey); document.addEventListener("keyup", onKey);
    const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return { x: g.cam.x + (e.clientX - r.left) * VW / r.width, y: g.cam.y + (e.clientY - r.top) * VH / r.height }; };
    canvas.addEventListener("pointerdown", (e) => {
      if (g.dialogOpen || g.finished) return;
      const p = toWorld(e);
      const hit = g.ents.filter((x) => x.visible && isInteractive(x) && Math.hypot(x.x - p.x, (x.y - (x.size || 40) / 3) - p.y) < Math.max(34, (x.size || 40) * .8)).sort((a, b) => dist(a, p) - dist(b, p))[0];
      g.target = hit ? { x: hit.x, y: hit.y + 30, ent: hit } : { x: clamp(p.x, 20, W - 20), y: clamp(p.y, 20, H - 20) };
      g.marker = { x: g.target.x, y: g.target.y, t: 0 };
    });
    root.querySelectorAll("[data-dir]").forEach((b) => {
      const [x, y] = b.dataset.dir.split(",").map(Number);
      const on = (e) => { e.preventDefault(); dpad.x = x || dpad.x; dpad.y = y || dpad.y; g.target = null; b.classList.add("down"); };
      const off = () => { if (x) dpad.x = 0; if (y) dpad.y = 0; b.classList.remove("down"); };
      b.addEventListener("pointerdown", on); ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => b.addEventListener(ev, off));
    });
    $("#actBtn").onclick = () => !g.dialogOpen && interact();

    /* ---------- interaction ---------- */
    const isInteractive = (e) => !e.deco && !e.auto && typeof e.on === "function";
    const near = (e, k = 1) => (e.rect ? Math.abs(g.player.x - e.x) < e.rect.w / 2 && Math.abs(g.player.y - e.y) < e.rect.h / 2 : dist(g.player, e) < (e.r || 56) * k);
    async function trigger(e) {
      if (g.busy) return; g.busy = true;
      try { await e.on(g, e); } catch (err) { console.error(err); }
      g.busy = false;
    }
    function interact(forced) {
      if (g.dialogOpen || g.finished) return;
      const cand = forced || g.ents.filter((e) => e.visible && isInteractive(e) && near(e)).sort((a, b) => dist(g.player, a) - dist(g.player, b))[0];
      if (cand) trigger(cand);
    }
    g.interact = interact;

    /* ---------- update ---------- */
    function collide(p) {
      p.x = clamp(p.x, 24, W - 24); p.y = clamp(p.y, 40, H - 12);
      for (const o of world.blockers || []) {
        if (o.r) { const d = Math.hypot(p.x - o.x, p.y - o.y); if (d < o.r + 14) { p.x = o.x + (p.x - o.x) / d * (o.r + 14); p.y = o.y + (p.y - o.y) / d * (o.r + 14); } }
        else if (p.x > o.x - 14 && p.x < o.x + o.w + 14 && p.y > o.y - 6 && p.y < o.y + o.h + 14) {
          const l = p.x - (o.x - 14), r = o.x + o.w + 14 - p.x, t = p.y - (o.y - 6), b = o.y + o.h + 14 - p.y, m = Math.min(l, r, t, b);
          if (m === l) p.x = o.x - 14; else if (m === r) p.x = o.x + o.w + 14; else if (m === t) p.y = o.y - 6; else p.y = o.y + o.h + 14;
        }
      }
      for (const e of g.ents) if (e.visible && e.solid) { const d = Math.hypot(p.x - e.x, p.y - e.y); if (d < e.solid + 12) { p.x = e.x + (p.x - e.x) / (d || 1) * (e.solid + 12); p.y = e.y + (p.y - e.y) / (d || 1) * (e.solid + 12); } }
      if (world.clamp) world.clamp(p, g);
    }
    function update(dt) {
      g.t += dt; if (g.shake > 0) g.shake -= dt;
      if (g.marker) { g.marker.t += dt; if (g.marker.t > 0.8) g.marker = null; }
      // NPC tweens always run (even while a dialog is open they pause for clarity)
      if (!g.dialogOpen && !g.finished) {
        const p = g.player; let dx = dpad.x, dy = dpad.y;
        keys.forEach((k) => { dx += moveKeys[k][0]; dy += moveKeys[k][1]; });
        if (!dx && !dy && g.target) {
          const d = dist(p, g.target);
          if (d < 8) { const t = g.target; g.target = null; if (t.ent && t.ent.visible) interact(t.ent); }
          else { dx = (g.target.x - p.x) / d; dy = (g.target.y - p.y) / d; }
        }
        const len = Math.hypot(dx, dy);
        if (len > 0) { const sp = (world.speed || 190) * dt / Math.max(1, len); const ox = p.x, oy = p.y; p.x += dx * sp; p.y += dy * sp; collide(p); if (dx) p.face = dx > 0 ? 1 : -1; p.walk += dt * 10; if (g.target && Math.hypot(p.x - ox, p.y - oy) < sp * .2) g.target = null; } else p.walk = 0;
        for (const e of g.ents) {
          if (!e.visible) continue;
          if (e.walkTo) { const w = e.walkTo, d = Math.hypot(w.x - e.x, w.y - e.y); if (d < 3) { e.walkTo = null; w.res(); } else { e.x += (w.x - e.x) / d * w.speed * dt; e.y += (w.y - e.y) / d * w.speed * dt; e.facing = w.x > e.x ? 1 : -1; } }
          if (e.follow && e.following) {
            const d = dist(e, p);
            if (d > 62) { const sp = 150 * dt; e.x += (p.x - e.x) / d * sp; e.y += (p.y - e.y) / d * sp; e.facing = p.x > e.x ? 1 : -1; }
            for (const o of g.ents) if (o !== e && o.follow && o.following && o.visible) { const od = dist(e, o); if (od < 34 && od > 0) { e.x += (e.x - o.x) / od * 40 * dt; e.y += (e.y - o.y) / od * 40 * dt; } }
          }
          if (e.auto && !e.done && typeof e.on === "function" && near(e)) { e.done = true; if (e.once !== false) trigger(e); }
        }
      }
      for (let i = g.waiters.length - 1; i >= 0; i--) { const w = g.waiters[i]; let ok = false; try { ok = w.fn(); } catch { ok = false; } if (ok) { g.waiters.splice(i, 1); w.res(); } }
      const tx = clamp(g.player.x - VW / 2, 0, Math.max(0, W - VW)), ty = clamp(g.player.y - VH / 2, 0, Math.max(0, H - VH));
      g.cam.x += (tx - g.cam.x) * Math.min(1, dt * 6); g.cam.y += (ty - g.cam.y) * Math.min(1, dt * 6);
    }

    /* ---------- draw ---------- */
    function drawEmoji(e, x, y, face = 1, bob = 0) {
      ctx.save(); ctx.translate(x, y - bob);
      if (!e.flat) { ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(0, 2 + bob, e.size * .38, e.size * .12, 0, 0, Math.PI * 2); ctx.fill(); }
      if (face < 0) ctx.scale(-1, 1);
      ctx.font = `${e.size}px ${EMOJI}`; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.fillText(e.emoji, 0, -2);
      ctx.restore();
    }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, VW, VH);
      const sh = g.shake > 0 ? (Math.random() - .5) * 8 : 0;
      ctx.save(); ctx.translate(Math.round(-g.cam.x + sh), Math.round(-g.cam.y + sh));
      world.bg(ctx, g);
      const list = g.ents.filter((e) => e.visible && (e.draw || e.emoji));
      list.push({ player: true, y: g.player.y });
      list.sort((a, b) => (a.layer || 0) - (b.layer || 0) || a.y - b.y);
      for (const e of list) {
        if (e.player) { const p = g.player; drawEmoji({ emoji: g.avatar, size: 48 }, p.x, p.y, p.face, Math.abs(Math.sin(p.walk)) * 4); if (g.state.carry) { ctx.save(); ctx.font = `30px ${EMOJI}`; ctx.textAlign = "center"; ctx.fillText(g.state.carry, p.x + p.face * 24, p.y - 22); ctx.restore(); } continue; }
        if (e.draw) e.draw(ctx, e, g); else drawEmoji(e, e.x, e.y, e.facing || 1, e.bob ? Math.abs(Math.sin(g.t * 3 + e.x)) * 3 : 0);
        if (e.label && near(e, 1.7) && !g.dialogOpen) { ctx.font = '700 13px Nunito, sans-serif'; const w = ctx.measureText(e.label).width + 14; ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.strokeStyle = "#1d2540"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(e.x - w / 2, e.y + 8, w, 20, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#1d2540"; ctx.textAlign = "center"; ctx.fillText(e.label, e.x, e.y + 22); }
        if (isInteractive(e) && near(e) && !g.dialogOpen) { ctx.font = `26px ${EMOJI}`; ctx.textAlign = "center"; ctx.fillText(e.hint || "💬", e.x, e.y - (e.size || 46) - 14 - Math.sin(g.t * 6) * 3); }
      }
      if (g.marker) { ctx.strokeStyle = "rgba(29,37,64,.6)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(g.marker.x, g.marker.y, 6 + g.marker.t * 22, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
      if (world.fx) world.fx(ctx, g, VW, VH);
    }

    /* ---------- finish ---------- */
    g.complete = async () => {
      if (g.finished) return; g.finished = true;
      g.target = null; hooks.onComplete && hooks.onComplete(world);
      const fin = $("#finish"); fin.hidden = false; VP.confetti(160);
      $("#fTitle").textContent = `${world.emoji} ${world.title} complete!`;
      $("#fMem").textContent = "Opening your memory verse…";
      $("#fPractice").href = "game.html?ref=" + encodeURIComponent(world.memory.ref);
      $("#fColor").href = "studio.html?ref=" + encodeURIComponent(world.memory.ref);
      try { const p = await VP.passage(world.memory.ref); $("#fMem").innerHTML = `<b>${VP.esc(p.reference)}</b><br>“${VP.esc(p.content)}”`; } catch { $("#fMem").textContent = "Your memory verse is waiting in the Play page!"; }
    };

    /* ---------- loop ---------- */
    let last = performance.now(), raf;
    function frame(now) { if (g.destroyed) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; update(dt); draw(); raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame);
    g.destroy = () => { g.destroyed = true; cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); document.removeEventListener("keyup", onKey); if (window.speechSynthesis) speechSynthesis.cancel(); };

    $("#hudTitle").textContent = `${world.emoji} ${world.title}`;
    g.cam.x = clamp(g.player.x - VW / 2, 0, Math.max(0, W - VW)); g.cam.y = clamp(g.player.y - VH / 2, 0, Math.max(0, H - VH));
    // Run the story. If it throws, the world is still explorable.
    Promise.resolve().then(() => world.script(g)).catch((e) => console.error("story error", e));
    return g;
  }

  window.Adventure = { create, drawJesus, VW, VH, EMOJI };
})();
