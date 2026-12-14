/* Verse Pals Adventures: seven worlds that walk through stories of Jesus.
   Scripture text always comes from the Bible API (by reference). The guide (Lumi) and the helpers
   are storytellers: they explain and ask questions, but they never replace the scripture itself. */
(function () {
  const { drawJesus } = Adventure;
  const LUMI = "Lumi the Lantern";
  const lumi = (g, text, o = {}) => g.say(LUMI, text, { emoji: "🏮", ...o });

  /* ---------- helpers ---------- */
  function rng(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function scatter(seed, n, x, y, w, h, emojis, size = [40, 56], opts = {}) {
    const r = rng(seed), out = [];
    for (let i = 0; i < n; i++) {
      const px = x + r() * w, py = y + r() * h;
      if ((opts.avoid || []).some((a) => px > a.x && px < a.x + a.w && py > a.y && py < a.y + a.h)) continue;
      out.push({ emoji: emojis[Math.floor(r() * emojis.length)], x: Math.round(px), y: Math.round(py), size: Math.round(size[0] + r() * (size[1] - size[0])), solid: opts.solid || 0, flat: opts.flat });
    }
    return out;
  }
  function blotches(c, W, H, seed, colors, n = 260, rmax = 60) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) { c.fillStyle = colors[Math.floor(r() * colors.length)]; c.globalAlpha = 0.35; c.beginPath(); c.ellipse(r() * W, r() * H, 14 + r() * rmax, 8 + r() * rmax * 0.6, 0, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
  }
  function rrect(c, x, y, w, h, rad) { c.beginPath(); c.moveTo(x + rad, y); c.arcTo(x + w, y, x + w, y + h, rad); c.arcTo(x + w, y + h, x, y + h, rad); c.arcTo(x, y + h, x, y, rad); c.arcTo(x, y, x + w, y, rad); c.closePath(); }
  function pathLine(c, pts, width, color) { c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = "round"; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); }
  function fence(c, x, y, w, h) { c.strokeStyle = "#7a5230"; c.lineWidth = 6; c.strokeRect(x, y, w, h); c.lineWidth = 3; for (let i = 0; i <= w; i += 28) { c.beginPath(); c.moveTo(x + i, y - 8); c.lineTo(x + i, y + 8); c.stroke(); c.beginPath(); c.moveTo(x + i, y + h - 8); c.lineTo(x + i, y + h + 8); c.stroke(); } }
  function glow(c, x, y, r, color) { const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, color); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
  const npc = (id, emoji, x, y, label, on, extra = {}) => ({ id, emoji, x, y, label, on, bob: true, solid: 14, size: 46, ...extra });
  const jesus = (id, x, y, on, extra = {}) => ({ id, x, y, size: 80, label: "Jesus", on, r: 80, solid: 16, draw: (c, e, g) => drawJesus(c, e.x, e.y, 1, e.pose || "stand", g.t), ...extra });
  function makeBg(world) { // static layer is painted once into an offscreen canvas
    world.bg = (ctx, g) => {
      if (!world._off) { const off = document.createElement("canvas"); off.width = world.W; off.height = world.H; world.paint(off.getContext("2d")); world._off = off; }
      ctx.drawImage(world._off, 0, 0); if (world.anim) world.anim(ctx, g);
    };
    return world;
  }
  const hudCount = (g, text, n, total) => { if (g._hc !== n) { g._hc = n; g.objective(text, [n, total]); } };

  /* ================= 1. Bethlehem ================= */
  const PEN = { x: 1020, y: 560, w: 300, h: 220 };
  const bethlehem = makeBg({
    id: "bethlehem", n: 1, title: "The Night in Bethlehem", emoji: "⭐", color: "#ffd35a", blurb: "Help the shepherds, hear the angel's good news, and find the baby in the manger.",
    W: 1500, H: 900, start: { x: 200, y: 720 }, memory: { ref: "LUK.2.11" },
    paint(c) {
      c.fillStyle = "#24493f"; c.fillRect(0, 0, 1500, 900); blotches(c, 1500, 900, 11, ["#1b3a35", "#2c5a4d", "#1f4a3a"]);
      pathLine(c, [[500, 450], [700, 520], [900, 420], [1100, 330], [1300, 260]], 70, "#8a7248"); pathLine(c, [[500, 450], [700, 520], [900, 420], [1100, 330], [1300, 260]], 54, "#a88e5d");
      fence(c, PEN.x, PEN.y, PEN.w, PEN.h);
      c.fillStyle = "#7d6a4f"; rrect(c, 1180, 90, 260, 160, 14); c.fill(); c.fillStyle = "#5d4a33"; c.beginPath(); c.moveTo(1160, 100); c.lineTo(1310, 30); c.lineTo(1460, 100); c.closePath(); c.fill();
      c.fillStyle = "#3b2d1e"; rrect(c, 1240, 150, 140, 100, 8); c.fill();
    },
    anim(c, g) {
      glow(c, 500, 450, 120 + Math.sin(g.t * 5) * 6, "rgba(255,180,70,.55)");
      if (g.state.manger) glow(c, 1310, 205, 80 + Math.sin(g.t * 3) * 5, "rgba(255,240,150,.7)");
      const s = g.state.pathStar; if (s) { c.save(); c.font = `54px ${Adventure.EMOJI}`; c.textAlign = "center"; c.globalAlpha = .9; c.fillText("⭐", 1310, 60 + Math.sin(g.t * 2) * 5); c.restore(); }
    },
    fx(c, g, VW, VH) {
      c.fillStyle = "rgba(8,14,50,.2)"; c.fillRect(0, 0, VW, VH);
      const fx = 500 - g.cam.x, fy = 450 - g.cam.y; const gr = c.createRadialGradient(fx, fy, 10, fx, fy, 230); gr.addColorStop(0, "rgba(255,170,60,.45)"); gr.addColorStop(1, "rgba(255,170,60,0)"); c.fillStyle = gr; c.fillRect(0, 0, VW, VH);
      if (g.state.angel) { const gr2 = c.createRadialGradient(VW / 2, 80, 10, VW / 2, 80, 420); gr2.addColorStop(0, "rgba(255,255,220,.5)"); gr2.addColorStop(1, "rgba(255,255,220,0)"); c.fillStyle = gr2; c.fillRect(0, 0, VW, VH); }
    },
    decor: [
      ...scatter(3, 26, 40, 40, 1420, 820, ["🌳", "🌲", "🪨", "🌿"], [40, 70], { solid: 18, avoid: [{ x: 380, y: 330, w: 260, h: 240 }, { x: 80, y: 600, w: 300, h: 240 }, PEN, { x: 1100, y: 80, w: 380, h: 260 }, { x: 600, y: 380, w: 700, h: 200 }] }),
      { emoji: "🔥", x: 500, y: 460, size: 54, solid: 20, flat: true },
    ],
    entities: [
      npc("shepherd", "🧔🏽", 430, 470, "Shepherd", async (g) => {
        if (!g.state.sheepDone) await g.say("Shepherd", g.state.started ? "Walk close to a sheep and it will follow you. Bring all 5 into the pen on the right!" : "Hello!", { emoji: "🧔🏽" });
        else await g.say("Shepherd", "Thank you for helping with the sheep!", { emoji: "🧔🏽" });
      }),
      ...[[320, 260], [760, 700], [900, 250], [640, 820], [1180, 460]].map(([x, y], i) => ({ id: "sheep" + i, emoji: "🐑", x, y, size: 40, r: 80, follow: true, auto: true, bob: true, on: (g, e) => { e.following = true; g.flash("🐑 A sheep is following you!"); } })),
      { id: "angel", emoji: "👼", x: 560, y: 360, size: 70, visible: false, flat: true, bob: true, on: (g) => g.say("Angel of the Lord", "Do not be afraid!", { emoji: "👼" }) },
      { id: "mary", emoji: "👩🏽", x: 1260, y: 232, size: 40, visible: false, bob: true }, { id: "joseph", emoji: "👨🏽", x: 1370, y: 232, size: 40, visible: false, bob: true },
      { id: "manger", emoji: "👶", x: 1315, y: 215, size: 38, visible: false, hint: "💛", label: "Baby Jesus in the manger", r: 110, on: (g) => { g.state.sawBaby = true; } },
    ],
    async script(g) {
      g.objective("Say hello to the shepherd");
      await lumi(g, "Hi, I'm Lumi! I'm a lantern who loves stories. Today we'll walk through real events from the Bible. Use the arrow keys or W-A-S-D to walk, or tap the ground. Tap anyone with a 💬 bubble to talk. Ready?");
      await lumi(g, "Our first stop is the fields near Bethlehem, long, long ago. It's nighttime. Let's read what the Bible says.", { ref: "LUK.2.8" });
      g.state.started = true;
      await g.say("Shepherd", "Oh, hello! My sheep wandered off in the dark. Could you help me bring all 5 back to the pen? Just walk close to a sheep and it will follow you!", { emoji: "🧔🏽" });
      let last = -1;
      await g.until(() => { const n = g.ents.filter((e) => e.follow && g.inRect(e, PEN)).length; if (n !== last) { last = n; g.objective("Bring the 5 sheep into the pen", [n, 5]); } return n >= 5; });
      g.state.sheepDone = true; g.flash("All the sheep are safe! 🐑");
      await g.say("Shepherd", "You did it! Thank you, friend. Now it's quiet again. Let's sit by the fire.", { emoji: "🧔🏽" });
      g.objective("Walk to the campfire"); await g.until(() => Math.hypot(g.player.x - 500, g.player.y - 460) < 130);
      g.state.angel = true; g.show("angel"); g.bump();
      await lumi(g, "Look! The sky is shining bright! An angel of the Lord appeared to the shepherds. They were very surprised and scared.");
      await g.say("Angel of the Lord", "Here is the good news from the angel:", { emoji: "👼", ref: "LUK.2.10-11" });
      await g.choose(LUMI, "If you were a shepherd that night, how would you feel?", [
        { label: "Amazed! 🤩", reply: "That makes sense! It was an amazing sight." },
        { label: "Scared, but excited 😮", reply: "The angel knew they were scared. That's why the first words were: Do not be afraid!" },
        { label: "Super happy! 😄", reply: "Good news is happy news, and this was the best news ever." },
      ], { emoji: "🏮" });
      g.hide("angel"); g.state.pathStar = true; g.state.angel = false;
      g.objective("Follow the path to Bethlehem (the star will guide you)");
      await g.until(() => g.inRect(g.player, { x: 1170, y: 200, w: 260, h: 200 }));
      g.show("mary", "joseph"); g.state.manger = true; g.show("manger");
      await lumi(g, "You made it to Bethlehem! The angel told the shepherds there would be a sign to help them find the baby.", { ref: "LUK.2.12" });
      g.objective("Find the baby in the manger");
      await g.until(() => g.state.sawBaby);
      await lumi(g, "The shepherds hurried to find Jesus, just like you!", { ref: "LUK.2.16" });
      await g.choose(LUMI, "Jesus is God's very best gift to the world. What small gift could YOU give back?", [
        { label: "A song of thanks 🎵", reply: "Singing to God is a wonderful gift!" },
        { label: "A kind word 💛", reply: "Kind words are a gift you can give every day." },
        { label: "A big smile 😊", reply: "A smile is a great way to share God's joy." },
      ], { emoji: "🏮" });
      g.complete();
    },
  });

  /* ================= 2. Jordan River ================= */
  const jordan = makeBg({
    id: "jordan", n: 2, title: "Jesus at the Jordan River", emoji: "🕊️", color: "#8bd3ff", blurb: "Meet John at the river and watch the heavens open when Jesus is baptized.",
    W: 1400, H: 900, start: { x: 180, y: 740 }, memory: { ref: "MAT.3.17" },
    blockers: [{ x: 820, y: 0, w: 580, h: 900 }],
    paint(c) {
      c.fillStyle = "#6fbf73"; c.fillRect(0, 0, 1400, 900); blotches(c, 1400, 900, 5, ["#5aa860", "#86d08a", "#7cc47f"]);
      c.fillStyle = "#e9d8a6"; c.beginPath(); c.moveTo(740, 0); c.quadraticCurveTo(700, 450, 760, 900); c.lineTo(820, 900); c.quadraticCurveTo(770, 450, 810, 0); c.closePath(); c.fill();
      c.fillStyle = "#4aa3d8"; c.beginPath(); c.moveTo(790, 0); c.quadraticCurveTo(750, 450, 800, 900); c.lineTo(1400, 900); c.lineTo(1400, 0); c.closePath(); c.fill();
    },
    anim(c, g) {
      c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 3;
      for (let i = 0; i < 28; i++) { const y = (i * 70 + g.t * 40) % 940 - 20, x = 880 + (i * 97) % 480; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 18, y - 8, x + 36, y); c.stroke(); }
      if (g.state.dove) { glow(c, 760, 380, 130 + Math.sin(g.t * 4) * 8, "rgba(255,255,200,.75)"); }
    },
    fx(c, g, VW, VH) { if (g.state.dove) { c.fillStyle = "rgba(255,250,210,.18)"; c.fillRect(0, 0, VW, VH); } },
    decor: [...scatter(8, 24, 20, 20, 700, 860, ["🌳", "🌿", "🌾", "🪨", "🌼"], [34, 62], { solid: 14, avoid: [{ x: 100, y: 600, w: 260, h: 280 }, { x: 540, y: 340, w: 200, h: 300 }] }),
      ...scatter(9, 10, 840, 30, 520, 840, ["🪷", "🌾"], [30, 40], { flat: true })],
    entities: [
      npc("p1", "👵🏽", 250, 330, "Visitor", async (g, e) => { await g.say("Visitor", "I came all the way to the Jordan River to hear John teach about God!", { emoji: "👵🏽" }); if (!e.met) { e.met = true; g.inc("met"); } }),
      npc("p2", "🧒🏿", 330, 560, "Visitor", async (g, e) => { await g.say("Visitor", "Everyone is talking about John. He says God's King is coming soon!", { emoji: "🧒🏿" }); if (!e.met) { e.met = true; g.inc("met"); } }),
      npc("p3", "👨🏻", 560, 250, "Visitor", async (g, e) => { await g.say("Visitor", "Look at the crowd! People are saying sorry for their wrongs and starting fresh with God.", { emoji: "👨🏻" }); if (!e.met) { e.met = true; g.inc("met"); } }),
      npc("john", "🧔🏼", 700, 430, "John", async (g) => {
        await g.say("John", "Hello! My name is John. People come to the Jordan River to turn back to God, and I baptize them in the water. Someone much greater than me is coming!", { emoji: "🧔🏼" }); g.state.johnTalk = true;
      }, { solid: 16 }),
      jesus("jesus", 380, 520, null, { visible: false }),
      { id: "dove", emoji: "🕊️", x: 760, y: 360, size: 64, visible: false, flat: true, bob: true },
    ],
    async script(g) {
      await lumi(g, "Hi again! Welcome to the Jordan River. Many people have come here to listen to a man named John. Let's meet them. Walk up to the visitors and tap them to say hello!");
      let last = -1; g.objective("Say hello to the 3 visitors", [0, 3]);
      await g.until(() => { const n = g.count("met"); if (n !== last) { last = n; g.objective("Say hello to the 3 visitors", [n, 3]); } return n >= 3; });
      g.objective("Go talk to John by the river"); await g.until(() => g.state.johnTalk);
      g.show("jesus"); g.objective("Watch! Someone is coming…");
      await lumi(g, "Look, someone is walking toward the river. It's Jesus! He came to be baptized by John.");
      await g.walkNpc("jesus", 700, 520, 80); g.player.face = 1;
      g.state.dove = true; g.show("dove"); g.bump();
      await lumi(g, "When Jesus came up out of the water, something amazing happened. Let's read it.", { ref: "MAT.3.16-17" });
      await g.choose(LUMI, "God said He was very pleased with His Son. God loves you, too! How does that feel?", [
        { label: "Loved ❤️", reply: "You are loved! God made you and He cares about you." },
        { label: "Happy 😊", reply: "Knowing God loves you is a great reason to be happy!" },
        { label: "Thankful 🙏", reply: "Saying thank you to God is always a good idea." },
      ], { emoji: "🏮" });
      g.complete();
    },
  });

  /* ================= 3. Storm on the Sea of Galilee ================= */
  const DECK = { x: 150, y: 120, w: 600, h: 330 };
  const galilee = makeBg({
    id: "galilee", n: 3, title: "The Storm on the Sea", emoji: "⛵", color: "#7fd0e8", blurb: "Hop in the boat, bail out the water, and find out who can calm a storm.",
    W: 900, H: 560, start: { x: 450, y: 380 }, memory: { ref: "MRK.4.39" },
    clamp(p) { p.x = Math.max(DECK.x + 30, Math.min(DECK.x + DECK.w - 30, p.x)); p.y = Math.max(DECK.y + 40, Math.min(DECK.y + DECK.h - 20, p.y)); },
    paint(c) {
      c.fillStyle = "#3d7e91"; c.fillRect(0, 0, 900, 560);
      c.fillStyle = "#7a4e2a"; c.beginPath(); c.moveTo(110, 120); c.quadraticCurveTo(450, 40, 790, 120); c.lineTo(740, 480); c.quadraticCurveTo(450, 540, 160, 480); c.closePath(); c.fill();
      c.fillStyle = "#b07a44"; c.beginPath(); c.moveTo(150, 130); c.quadraticCurveTo(450, 60, 750, 130); c.lineTo(710, 455); c.quadraticCurveTo(450, 500, 190, 455); c.closePath(); c.fill();
      c.strokeStyle = "rgba(80,45,15,.55)"; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(170 + i * 66, 100); c.lineTo(190 + i * 62, 480); c.stroke(); }
      c.fillStyle = "#d9b27c"; rrect(c, 640, 190, 90, 130, 14); c.fill(); c.strokeStyle = "#7a4e2a"; c.lineWidth = 3; c.stroke();
    },
    anim(c, g) {
      const calm = g.state.calm, amp = calm ? 3 : 14;
      c.fillStyle = calm ? "#6ec5e0" : "#2f6a7d"; c.fillRect(0, 0, 900, 560);
      c.strokeStyle = calm ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.7)"; c.lineWidth = calm ? 3 : 5; c.lineCap = "round";
      for (let i = 0; i < 18; i++) { const y = 20 + i * 32, ph = g.t * (calm ? 1 : 3) + i; c.beginPath(); for (let x = 0; x <= 900; x += 30) c.lineTo(x, y + Math.sin(x / 60 + ph) * amp); c.stroke(); }
      c.drawImage(galilee._off, 0, 0);
      if (g.state.calm) { c.save(); c.font = `64px ${Adventure.EMOJI}`; c.fillText("🌈", 700, 90); c.restore(); }
    },
    fx(c, g, VW, VH) {
      if (g.state.calm) { c.fillStyle = "rgba(255,250,210,.12)"; c.fillRect(0, 0, VW, VH); return; }
      c.fillStyle = "rgba(15,25,60,.45)"; c.fillRect(0, 0, VW, VH);
      c.strokeStyle = "rgba(200,225,255,.65)"; c.lineWidth = 2; c.beginPath();
      for (let i = 0; i < 70; i++) { const x = (i * 97 + g.t * 420) % (VW + 100) - 50, y = (i * 53 + g.t * 520) % (VH + 40) - 20; c.moveTo(x, y); c.lineTo(x - 10, y + 24); } c.stroke();
      const f = Math.sin(g.t * 1.7) * Math.sin(g.t * 5.3); if (f > 0.93) { c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(0, 0, VW, VH); }
    },
    entities: [
      ...[[260, 200], [330, 390], [460, 170], [560, 400], [200, 330], [510, 300]].map(([x, y], i) => ({ id: "puddle" + i, emoji: "💦", x, y, size: 40, flat: true, auto: true, r: 44, on: (g, e) => { e.visible = false; g.inc("bailed"); g.flash("🪣 Bailed out!"); } })),
      ...[["d1", "🧑🏽", 330, 250], ["d2", "👨🏿", 560, 270], ["d3", "👨🏻", 420, 440]].map(([id, em, x, y]) => npc(id, em, x, y, "Friend of Jesus", async (g, e) => {
        await g.say("Friend of Jesus", id === "d1" ? "The waves are so big! Our boat is filling with water!" : id === "d2" ? "I've fished on this sea my whole life, and I've never seen a storm like this!" : "Jesus is asleep at the back of the boat. Should we wake Him?", { emoji: em });
        if (!e.met) { e.met = true; g.inc("talked"); }
      })),
      jesus("jesus", 685, 270, async (g) => {
        if (g.count("bailed") < 6) await lumi(g, "Jesus is sleeping on the cushion. First, let's help bail out the water! Walk over the 💦 puddles.");
        else if (g.count("talked") < 3) await lumi(g, "Let's talk to Jesus' three friends first. They're scared!");
        else g.state.woke = true;
      }, { pose: "sleep", hint: "🤚", r: 90 }),
    ],
    async script(g) {
      await lumi(g, "Whoa, hold on! We're in a boat on the Sea of Galilee, and a big storm is coming. Jesus' friends were here that day. Let's read what happened.", { ref: "MRK.4.37-38" });
      let last = -1; g.objective("Bail out the water! Walk over the 6 puddles 💦", [0, 6]);
      await g.until(() => { const n = g.count("bailed"); if (n !== last) { last = n; g.objective("Bail out the water! Walk over the 6 puddles 💦", [n, 6]); } return n >= 6; });
      last = -1; g.objective("Talk to Jesus' 3 friends", [0, 3]);
      await g.until(() => { const n = g.count("talked"); if (n !== last) { last = n; g.objective("Talk to Jesus' 3 friends", [n, 3]); } return n >= 3; });
      g.objective("Wake up Jesus!"); await g.until(() => g.state.woke);
      g.bump(); g.state.calm = true; g.ent("jesus").pose = "stand"; g.ent("jesus").y = 300;
      await lumi(g, "Jesus got up and spoke to the storm. Listen to what happened.", { ref: "MRK.4.39" });
      await g.choose(LUMI, "Jesus has power over wind and waves. What can you do when YOU feel scared?", [
        { label: "Pray to God 🙏", reply: "Yes! Talking to God is a great thing to do when you're scared." },
        { label: "Tell someone I trust 🤗", reply: "Good idea! Sharing your worries with someone who loves you helps." },
        { label: "Remember Jesus is with me 💛", reply: "That's right. Jesus is with us in every storm." },
      ], { emoji: "🏮" });
      g.complete();
    },
  });

  /* ================= 4. Feeding the 5,000 ================= */
  const feeding = makeBg({
    id: "feeding", n: 4, title: "A Boy's Lunch", emoji: "🍞", color: "#ffcf7a", blurb: "Share a boy's small lunch and see how God can do big things.",
    W: 1500, H: 900, start: { x: 180, y: 780 }, memory: { ref: "JHN.6.11" },
    paint(c) {
      c.fillStyle = "#8fd18a"; c.fillRect(0, 0, 1500, 900); blotches(c, 1500, 900, 21, ["#7cc57a", "#a4dd9c", "#6fb872"], 320);
      const r = rng(77); for (let i = 0; i < 80; i++) { c.font = `20px ${Adventure.EMOJI}`; c.fillText(["🌼", "🌸", "🌷"][i % 3], r() * 1480, r() * 880 + 20); }
    },
    anim(c, g) { if (g.state.blessed) glow(c, 750, 380, 120 + Math.sin(g.t * 4) * 8, "rgba(255,235,150,.55)"); },
    decor: scatter(31, 12, 20, 20, 1460, 860, ["🌳", "🪨", "🌿"], [40, 64], { solid: 16, avoid: [{ x: 100, y: 650, w: 300, h: 220 }, { x: 600, y: 220, w: 300, h: 360 }] }),
    entities: [
      jesus("jesus", 750, 400, async (g) => {
        if (!g.state.hasLunch) await lumi(g, "Jesus is teaching the big crowd. They're getting hungry. I wonder how they'll get food? Maybe there's a boy nearby with a lunch…");
        else if (!g.state.blessed) g.state.deliver = true;
        else await lumi(g, "Jesus gave thanks for the food. Now let's share it with everyone!");
      }),
      npc("boy", "🧒🏽", 330, 790, "Boy with a lunch", async (g) => {
        if (g.state.hasLunch) { await g.say("Boy", "I'm happy to share my lunch!", { emoji: "🧒🏽" }); return; }
        await g.say("Boy", "I brought my lunch today: some bread and fish. But there are SO many people here!", { emoji: "🧒🏽", ref: "JHN.6.9" });
        const i = await g.choose("Boy", "Would you carry my lunch to Jesus?", [{ label: "Yes, I'll carry it! 🧺" }, { label: "Let's go together! 🤝" }], { emoji: "🧒🏽" });
        g.state.hasLunch = true; g.state.carry = "🧺"; g.hide("boy"); g.flash("You're carrying the lunch! Take it to Jesus.");
      }),
      ...[[400, 250], [1100, 260], [260, 560], [1180, 640], [760, 720]].map(([x, y], i) => npc("grp" + i, "🧑‍🤝‍🧑", x, y, "Hungry group", async (g, e) => {
        if (e.fed) { await g.say("Group", "Thank you! That was so yummy! 😋", { emoji: "🧑‍🤝‍🧑" }); return; }
        if (!g.state.blessed) { await g.say("Group", "We're so hungry! Is there any food?", { emoji: "🧑‍🤝‍🧑" }); return; }
        e.fed = true; e.label = "Fed ✅"; g.inc("fed"); g.flash("🍞 They're happy and full!");
      }, { size: 58, solid: 22 })),
      ...Array.from({ length: 12 }, (_, i) => ({ id: "bk" + i, emoji: "🧺", x: 520 + (i % 6) * 90 + (i > 5 ? 30 : 0), y: 520 + Math.floor(i / 6) * 90, size: 36, flat: true, auto: true, visible: false, r: 44, on: (g, e) => { e.visible = false; g.inc("baskets"); } })),
    ],
    async script(g) {
      await lumi(g, "We're on a grassy hillside near the Sea of Galilee. A huge crowd has followed Jesus, more than 5,000 people! Walk around and find the boy with the lunch.");
      g.objective("Find the boy with the lunch"); await g.until(() => g.state.hasLunch);
      g.objective("Carry the lunch to Jesus"); await g.until(() => g.state.deliver);
      g.state.blessed = true; g.state.carry = "🍞"; g.bump();
      await lumi(g, "Jesus took the lunch and prayed. Let's read what the Bible says happened next.", { ref: "JHN.6.11" });
      let last = -1;
      await g.until(() => { const n = g.count("fed"); if (n !== last) { last = n; g.objective("Share the food with the 5 hungry groups", [n, 5]); } return n >= 5; });
      g.state.carry = null; g.flash("Everyone is full! 🎉");
      await lumi(g, "Everyone ate until they were full, from one small lunch! There was food left over. The Bible says 12 baskets full. Let's collect them!");
      for (let i = 0; i < 12; i++) g.show("bk" + i);
      last = -1; await g.until(() => { const n = g.count("baskets"); if (n !== last) { last = n; g.objective("Collect the leftover baskets 🧺", [n, 12]); } return n >= 12; });
      await g.choose(LUMI, "The boy shared what little he had, and Jesus did something big. What could YOU share today?", [
        { label: "My toys 🧸", reply: "Sharing toys makes playtime more fun for everyone." },
        { label: "My snack 🍎", reply: "Sharing food is just like the boy did!" },
        { label: "My time ⏰", reply: "Spending time with someone is a wonderful gift." },
      ], { emoji: "🏮" });
      g.complete();
    },
  });

  /* ================= 5. Zacchaeus in Jericho ================= */
  const zacchaeus = makeBg({
    id: "zacchaeus", n: 5, title: "The Man in the Tree", emoji: "🌳", color: "#c8e68c", blurb: "Spot a little man up a big tree and meet Jesus on a busy street in Jericho.",
    W: 1500, H: 900, start: { x: 150, y: 730 }, memory: { ref: "LUK.19.10" },
    paint(c) {
      c.fillStyle = "#e6d3a3"; c.fillRect(0, 0, 1500, 900); blotches(c, 1500, 900, 40, ["#d9c28b", "#f0e2b8", "#cfb87c"], 260);
      c.fillStyle = "#b99a62"; c.fillRect(0, 410, 1500, 160); c.fillStyle = "#cdb078"; c.fillRect(0, 420, 1500, 140);
      c.fillStyle = "#8fbf6f"; c.fillRect(0, 0, 1500, 120); c.fillRect(0, 800, 1500, 100);
    },
    anim(c, g) { if (g.state.together) glow(c, g.ent("jesus").x, g.ent("jesus").y - 30, 90, "rgba(255,235,150,.4)"); },
    decor: [
      { emoji: "🏠", x: 250, y: 330, size: 90, solid: 40 }, { emoji: "🏡", x: 520, y: 300, size: 90, solid: 40 }, { emoji: "🏠", x: 1150, y: 320, size: 90, solid: 40 },
      { emoji: "🏘️", x: 380, y: 760, size: 90, solid: 40 }, { emoji: "🏠", x: 1050, y: 760, size: 90, solid: 40 },
      ...scatter(52, 8, 20, 600, 1460, 280, ["🌴", "🌿", "🪨"], [40, 60], { solid: 14, avoid: [{ x: 100, y: 650, w: 200, h: 200 }] }),
    ],
    entities: [
      { id: "tree", emoji: "🌳", x: 900, y: 360, size: 150, solid: 38, flat: false, label: "Sycamore tree", hint: "👀", r: 130, on: async (g) => {
        await g.say("Lumi the Lantern", "Hmm, is someone up in that tree? Let's see what the Bible says about a man named Zacchaeus.", { emoji: "🏮", ref: "LUK.19.2-4" }); g.state.sawZac = true;
      } },
      { id: "zacTree", emoji: "🧑🏻", x: 905, y: 268, size: 38, flat: true, layer: 2, bob: true },
      ...scatter(60, 0, 0, 0, 0, 0, []),
      ...[[380, 480], [470, 520], [600, 470], [690, 530], [1060, 470], [1150, 520]].map(([x, y], i) => npc("c" + i, ["🧑🏽", "👩🏾", "🧔🏻", "👵🏼", "👦🏿", "👩🏻"][i], x, y, "", async (g, e) => { await g.say("Neighbor", ["Jesus is coming to town! Everyone wants to see Him!", "I can't see over this crowd. So many people!", "I heard Jesus helps people and teaches about God.", "Make way, please! Jesus is coming!", "Look, there's someone up in that tree!", "What a busy day in Jericho!"][i], { emoji: e.emoji }); }, { solid: 14 })),
      jesus("jesus", 120, 490, async (g) => { if (g.state.jesusAtTree && !g.state.called) g.state.called = true; else await lumi(g, "Jesus is walking through Jericho."); }, { visible: false, hint: "💬" }),
      npc("zac", "🧑🏻", 930, 500, "Zacchaeus", async (g) => { await g.say("Zacchaeus", g.state.together ? "Come, let's go to my house!" : "Hello!", { emoji: "🧑🏻" }); }, { visible: false, size: 44 }),
      { id: "zhouseDeco", emoji: "🏠", x: 1320, y: 300, size: 100, solid: 40, label: "Zacchaeus's house", hint: "", deco: true },
    ],
    async script(g) {
      await lumi(g, "We're in Jericho, a busy town with a long, dusty road. Jesus is passing through today, and the whole town wants to see Him!");
      g.objective("Look for someone in the big sycamore tree"); await g.until(() => g.state.sawZac);
      g.show("jesus"); g.objective("Here comes Jesus! Walk to the tree");
      await lumi(g, "Look, here comes Jesus down the road! Walk over to the tree to see what happens.");
      g.ent("jesus").on = null; g.walkNpc("jesus", 840, 490, 85);
      await g.until(() => Math.hypot(g.player.x - 880, g.player.y - 480) < 150 && Math.hypot(g.ent("jesus").x - 840, g.ent("jesus").y - 490) < 12);
      g.state.jesusAtTree = true;
      await lumi(g, "Jesus stopped right under the tree. He looked up and said something surprising.", { ref: "LUK.19.5" });
      g.hide("zacTree"); g.show("zac"); g.state.together = true;
      g.objective("Walk with Jesus and Zacchaeus to the house");
      g.walkNpc("jesus", 1180, 500, 75); g.walkNpc("zac", 1230, 520, 75);
      await g.until(() => g.inRect(g.player, { x: 1170, y: 330, w: 220, h: 220 }));
      await g.say("Zacchaeus", "Zacchaeus was so happy to have Jesus visit. He made a big, kind decision. Here's what the Bible says:", { emoji: "🧑🏻", ref: "LUK.19.8-9" });
      await g.choose(LUMI, "Zacchaeus shared with people in need and made things right. What kind thing could you do today?", [
        { label: "Share with a friend 🤝", reply: "Sharing makes both of you happy!" },
        { label: "Say sorry if I hurt someone 💛", reply: "Saying sorry is brave. Zacchaeus did that, too!" },
        { label: "Help someone in need 🌟", reply: "Helping others is a way to show Jesus' love." },
      ], { emoji: "🏮" });
      g.complete();
    },
  });

  /* ================= 6. Palm Branches ================= */
  const palm = makeBg({
    id: "palm", n: 6, title: "Hosanna! The Road to Jerusalem", emoji: "🌴", color: "#a8e08a", blurb: "Wave palm branches and cheer as Jesus rides into Jerusalem.",
    W: 1600, H: 800, start: { x: 120, y: 620 }, memory: { ref: "JHN.12.13" },
    paint(c) {
      c.fillStyle = "#9bd37e"; c.fillRect(0, 0, 1600, 800); blotches(c, 1600, 800, 61, ["#88c46c", "#b2de97"], 240);
      pathLine(c, [[0, 520], [500, 480], [900, 500], [1400, 420]], 150, "#c9a86a"); pathLine(c, [[0, 520], [500, 480], [900, 500], [1400, 420]], 120, "#dcc085");
      c.fillStyle = "#cdbd9a"; rrect(c, 1400, 160, 200, 520, 10); c.fill(); c.fillStyle = "#5d4a33"; c.beginPath(); c.moveTo(1470, 680); c.lineTo(1470, 400); c.arc(1530, 400, 60, Math.PI, 0); c.lineTo(1590, 680); c.closePath(); c.fill();
    },
    anim(c, g) { c.save(); c.font = `64px ${Adventure.EMOJI}`; c.textAlign = "center"; c.fillText("🏛️", 1500, 150); c.restore(); },
    decor: scatter(71, 22, 20, 20, 1360, 760, ["🌴", "🌴", "🌿", "🌼"], [50, 86], { solid: 16, avoid: [{ x: 0, y: 400, w: 1420, h: 220 }] }),
    entities: [
      ...[[360, 350], [700, 330], [1000, 360], [380, 620], [820, 650], [1180, 300]].map(([x, y], i) => ({ id: "lf" + i, emoji: "🌿", x, y, size: 40, flat: true, auto: true, r: 46, on: (g, e) => { e.visible = false; g.inc("leaves"); g.flash("🌿 Palm branch!"); } })),
      ...[[520, 400, "🧑🏽‍🤝‍🧑🏿"], [900, 420, "👨‍👩‍👧"], [1150, 590, "🧑‍🤝‍🧑"], [650, 610, "👨‍👩‍👦"]].map(([x, y, em], i) => npc("cr" + i, em, x, y, "Crowd", async (g, e) => {
        if (g.state.celebrate !== true) { await g.say("Crowd", "Jesus is coming! Gather palm branches so we can welcome Him!", { emoji: em }); return; }
        if (!e.cheered) { e.cheered = true; e.label = "Hosanna! ✅"; g.inc("cheered"); await g.say("Crowd", "Hosanna! Hosanna! Praise God!", { emoji: em }); }
      }, { size: 58, solid: 22 })),
      jesus("jesus", 260, 520, async (g) => { await lumi(g, "Jesus is riding a donkey into Jerusalem, just as the Bible said it would happen."); }, { r: 90, y: 520 }),
      { id: "donkey", emoji: "🫏", x: 310, y: 530, size: 62, bob: true },
    ],
    async script(g) {
      await lumi(g, "We're on the road to Jerusalem. A big, happy crowd is waiting for Jesus. In those days, people welcomed a king by waving palm branches. Let's join the celebration!");
      let last = -1; g.objective("Collect 6 palm branches 🌿", [0, 6]);
      await g.until(() => { const n = g.count("leaves"); if (n !== last) { last = n; g.objective("Collect 6 palm branches 🌿", [n, 6]); } return n >= 6; });
      g.state.celebrate = true; g.state.carry = "🌿";
      await lumi(g, "Now wave your palm branches! Tell each group in the crowd to shout \"Hosanna!\"");
      last = -1; await g.until(() => { const n = g.count("cheered"); if (n !== last) { last = n; g.objective("Cheer with the 4 groups: Hosanna!", [n, 4]); } return n >= 4; });
      g.objective("Walk with Jesus to the city gate");
      g.walkNpc("jesus", 1340, 470, 70); g.walkNpc("donkey", 1390, 480, 70);
      await g.until(() => g.inRect(g.player, { x: 1280, y: 340, w: 200, h: 240 }));
      await lumi(g, "You walked with Jesus all the way to the gate! Here's what the people said that day.", { ref: "JHN.12.12-13" });
      g.state.carry = null;
      await g.choose(LUMI, "The people praised Jesus with joy. How can YOU praise Jesus today?", [
        { label: "Sing a song 🎶", reply: "Singing is a joyful way to praise God." },
        { label: "Say thank You 🙏", reply: "Thank-you prayers make God smile." },
        { label: "Be kind to others 💛", reply: "Kindness shows Jesus' love in action." },
      ], { emoji: "🏮" });
      g.complete();
    },
  });

  /* ================= 7. Easter Morning ================= */
  const easter = makeBg({
    id: "easter", n: 7, title: "Easter Morning", emoji: "🌅", color: "#ffb7d5", blurb: "Walk to the garden at sunrise and discover the best news ever.",
    W: 1500, H: 900, start: { x: 150, y: 780 }, memory: { ref: "LUK.24.6" },
    paint(c) {
      c.fillStyle = "#8ac47e"; c.fillRect(0, 0, 1500, 900); blotches(c, 1500, 900, 91, ["#79b46f", "#9fd392", "#6fa866"], 280);
      pathLine(c, [[150, 800], [500, 700], [800, 520], [1100, 400], [1230, 330]], 80, "#cdb98c");
      c.fillStyle = "#9a9486"; c.beginPath(); c.moveTo(980, 380); c.quadraticCurveTo(1100, 60, 1360, 60); c.quadraticCurveTo(1500, 120, 1500, 380); c.closePath(); c.fill();
      c.fillStyle = "#b3ad9f"; c.beginPath(); c.moveTo(1040, 380); c.quadraticCurveTo(1130, 110, 1340, 110); c.quadraticCurveTo(1450, 150, 1450, 380); c.closePath(); c.fill();
      c.fillStyle = "#14101a"; c.beginPath(); c.arc(1240, 290, 84, Math.PI, 0); c.lineTo(1324, 380); c.lineTo(1156, 380); c.closePath(); c.fill();
    },
    anim(c, g) {
      const open = g.state.open || 0; if (g.state.stoneOpen && open < 1) g.state.open = Math.min(1, open + 0.012);
      const sx = 1160 - (g.state.open || 0) * 150; c.fillStyle = "#cfc8b8"; c.strokeStyle = "#6f695b"; c.lineWidth = 6; c.beginPath(); c.arc(sx, 330, 80, 0, Math.PI * 2); c.fill(); c.stroke();
      if (g.state.open >= 1) glow(c, 1240, 320, 110 + Math.sin(g.t * 3) * 6, "rgba(255,245,170,.65)");
    },
    fx(c, g, VW, VH) {
      const d = Math.min(1, Math.max(0, (g.player.x - 150) / 1000)) * (g.state.stoneOpen ? 1 : 0.85);
      c.fillStyle = `rgba(40,30,90,${0.5 * (1 - d)})`; c.fillRect(0, 0, VW, VH);
      if (d > 0.2) { c.fillStyle = `rgba(255,170,120,${0.18 * d})`; c.fillRect(0, 0, VW, VH); }
    },
    decor: scatter(101, 22, 20, 20, 1460, 860, ["🌳", "🌿", "🌸", "🪨", "🌷"], [36, 62], { solid: 14, avoid: [{ x: 80, y: 600, w: 260, h: 280 }, { x: 400, y: 560, w: 760, h: 360 }, { x: 900, y: 240, w: 600, h: 260 }] }),
    entities: [
      npc("w1", "👩🏽", 190, 740, "Friend", null, { follow: true, following: true, solid: 0 }), npc("w2", "👩🏻", 120, 790, "Friend", null, { follow: true, following: true, solid: 0 }),
      { id: "angel", emoji: "👼", x: 1250, y: 400, size: 70, visible: false, flat: true, bob: true },
      ...[[600, 700, "🧑🏾"], [420, 380, "🧑🏼"], [900, 760, "👨🏽"]].map(([x, y, em], i) => npc("fr" + i, em, x, y, "Friend of Jesus", async (g, e) => {
        if (!g.state.news) { await g.say("Friend of Jesus", "I'm so sad today…", { emoji: em }); return; }
        if (!e.told) { e.told = true; e.label = "Told ✅"; g.inc("told"); await g.say("Friend of Jesus", "Jesus is ALIVE? That's the best news ever! Thank you for telling me!", { emoji: em }); }
      }, { visible: true })),
    ],
    async script(g) {
      await lumi(g, "This is a very special morning. A few days earlier, Jesus' friends were very sad because Jesus had died. But God had a wonderful surprise waiting! Two of Jesus' friends are walking to the garden at sunrise. Walk with them.");
      g.objective("Walk to the garden tomb as the sun rises"); await g.until(() => g.inRect(g.player, { x: 1080, y: 330, w: 340, h: 200 }));
      g.bump(); g.state.stoneOpen = true; g.show("angel");
      await lumi(g, "Look! The big stone has been rolled away from the tomb! The friends were amazed and afraid. Then they heard a message.");
      await g.say("Heavenly messengers", "Here's what they said:", { emoji: "👼", ref: "LUK.24.5-6" });
      g.state.news = true; g.ents.filter((e) => e.follow).forEach((e) => (e.following = false));
      g.objective("Run and tell 3 friends the good news!", [0, 3]); let last = -1;
      await g.until(() => { const n = g.count("told"); if (n !== last) { last = n; g.objective("Run and tell 3 friends the good news!", [n, 3]); } return n >= 3; });
      await g.choose(LUMI, "Jesus is alive! That's why we celebrate Easter. How does that good news make you feel?", [
        { label: "Joyful! 🎉", reply: "Yes! This is the happiest news in the whole world." },
        { label: "Hopeful 🌈", reply: "Jesus being alive gives us hope that never ends." },
        { label: "I want to tell everyone! 📣", reply: "Just like the friends who ran to share the news!" },
      ], { emoji: "🏮" });
      g.complete();
    },
  });

  window.WORLDS = [bethlehem, jordan, galilee, feeding, zacchaeus, palm, easter];
})();
