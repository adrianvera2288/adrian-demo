/* Verse Pals Studio: original coloring-page scenes (800 x 520), drawn as SVG regions.
   Each region can be filled with a color or pattern. `lines` are decorative strokes. */
(function () {
  const f = (n) => +n.toFixed(1);
  const star = (cx, cy, r, ir = r * 0.45) => {
    let d = "";
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? ir : r; d += (i ? "L" : "M") + f(cx + Math.cos(a) * rad) + " " + f(cy + Math.sin(a) * rad); }
    return d + "Z";
  };
  const heart = (cx, cy, s) => `M${cx} ${cy + s * .9}C${f(cx - s * 1.5)} ${f(cy - s * .1)} ${f(cx - s * .9)} ${f(cy - s * 1.1)} ${cx} ${f(cy - s * .35)}C${f(cx + s * .9)} ${f(cy - s * 1.1)} ${f(cx + s * 1.5)} ${f(cy - s * .1)} ${cx} ${f(cy + s * .9)}Z`;
  const cloud = (x, y, s) => `M${f(x + 20 * s)} ${y}A${f(20 * s)} ${f(20 * s)} 0 0 1 ${f(x + 20 * s)} ${f(y - 40 * s)}A${f(28 * s)} ${f(28 * s)} 0 0 1 ${f(x + 70 * s)} ${f(y - 52 * s)}A${f(24 * s)} ${f(24 * s)} 0 0 1 ${f(x + 105 * s)} ${f(y - 30 * s)}A${f(20 * s)} ${f(20 * s)} 0 0 1 ${f(x + 100 * s)} ${y}Z`;
  const band = (cx, cy, r1, r2) => `M${cx - r1} ${cy}A${r1} ${r1} 0 0 1 ${cx + r1} ${cy}L${cx + r2} ${cy}A${r2} ${r2} 0 0 0 ${cx - r2} ${cy}Z`;
  const tri = (x1, y1, x2, y2, x3, y3) => `M${x1} ${y1}L${x2} ${y2}L${x3} ${y3}Z`;
  const C = (id, name, cx, cy, r) => ({ id, name, tag: "circle", a: { cx, cy, r } });
  const E = (id, name, cx, cy, rx, ry, rot = 0) => ({ id, name, tag: "ellipse", a: { cx, cy, rx, ry }, rot: rot ? `rotate(${rot} ${cx} ${cy})` : "" });
  const Rc = (id, name, x, y, w, h, rx = 0) => ({ id, name, tag: "rect", a: { x, y, width: w, height: h, rx } });
  const P = (id, name, d) => ({ id, name, tag: "path", a: { d } });

  // A flower made of petals and a center
  function flower(prefix, cx, cy, s, petals = 6) {
    const out = [];
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2, px = cx + Math.cos(a) * 24 * s, py = cy + Math.sin(a) * 24 * s;
      out.push(E(`${prefix}p${i}`, "Petal", f(px), f(py), f(17 * s), f(17 * s)));
    }
    out.push(C(`${prefix}c`, "Flower center", cx, cy, f(15 * s)));
    return out;
  }

  const SCENES = [
    {
      id: "shepherd", name: "Shepherd Hill", emoji: "🐑",
      tips: ["Color the sky first, then the hills. Big shapes first, small details last!", "Wool is soft and fluffy. Try dots or a light color on the sheep's puffs.", "Distant hills look lighter. Make the far hill a lighter green than the near one."],
      regions: [
        Rc("sky", "Sky", 0, 0, 800, 340), C("sun", "Sun", 720, 70, 44), P("cl1", "Cloud", cloud(70, 130, 1.2)), P("cl2", "Cloud", cloud(380, 100, 1)),
        P("far", "Far hill", "M0 330Q200 230 420 300T800 280L800 520L0 520Z"), P("near", "Near hill", "M0 430Q250 340 520 410T800 390L800 520L0 520Z"),
        E("pond", "Pond", 590, 478, 120, 28),
        Rc("trunk", "Tree trunk", 635, 270, 34, 130), C("crown", "Tree top", 652, 235, 70),
        Rc("leg1", "Sheep leg", 255, 440, 15, 50), Rc("leg2", "Sheep leg", 335, 440, 15, 50),
        C("w1", "Wool", 245, 412, 34), C("w2", "Wool", 290, 385, 40), C("w3", "Wool", 340, 395, 38), C("w4", "Wool", 300, 432, 36), C("w5", "Wool", 262, 445, 26),
        E("ear", "Sheep ear", 372, 392, 10, 17, -25), E("head", "Sheep head", 388, 418, 27, 30),
        ...flower("f1", 110, 470, 0.9), ...flower("f2", 530, 495, 0.7, 5),
      ],
      lines: [{ d: "M110 495V520M530 512V520" }, { d: "M382 410h.1M394 410h.1", w: 7 }],
    },
    {
      id: "lantern", name: "Light of the World", emoji: "🏮",
      tips: ["Night scenes glow! Try dark blues for the sky and warm yellows near the light.", "Color the glow with a light yellow, then the sky darker, so the light really pops.", "Add patterns to the roofs to make each house special."],
      regions: [
        Rc("sky", "Night sky", 0, 0, 800, 520), C("moon", "Moon", 120, 100, 46),
        P("s1", "Star", star(260, 80, 22)), P("s2", "Star", star(560, 70, 18)), P("s3", "Star", star(700, 150, 24)), P("s4", "Star", star(60, 220, 16)), P("s5", "Star", star(470, 150, 14)),
        P("hill", "Hill", "M0 400Q200 340 400 390T800 380L800 520L0 520Z"),
        C("glow", "Glow", 400, 270, 175),
        Rc("h1", "House", 50, 300, 170, 130), P("r1", "Roof", tri(35, 300, 135, 230, 235, 300)), Rc("d1", "Door", 110, 365, 45, 65), Rc("w1", "Window", 70, 325, 32, 32),
        Rc("h2", "House", 580, 310, 170, 120), P("r2", "Roof", tri(565, 310, 665, 240, 765, 310)), Rc("d2", "Door", 640, 370, 45, 60), Rc("w2", "Window", 700, 335, 32, 32),
        Rc("base", "Lantern base", 345, 400, 110, 22, 6), Rc("body", "Lantern glass", 355, 220, 90, 180, 14), P("top", "Lantern top", tri(335, 222, 400, 160, 465, 222)),
        P("flame", "Flame", "M400 395C360 350 380 310 400 270C420 310 440 350 400 395Z"), C("ring", "Handle ring", 400, 148, 14),
      ],
      lines: [{ d: "M355 310H445M355 350H445" }],
    },
    {
      id: "heart", name: "Big Heart of Love", emoji: "💛",
      tips: ["Warm colors (red, orange, yellow) feel cozy. Cool colors (blue, purple) feel calm. Which feels like love to you?", "Try coloring the rainbow bands in order: red, orange, yellow, green, blue, purple!", "Give the big heart a pattern, then leave the inside heart solid so it stands out."],
      regions: [
        Rc("bg", "Background", 0, 0, 800, 520), P("rb1", "Rainbow", band(400, 470, 360, 330)), P("rb2", "Rainbow", band(400, 470, 330, 300)), P("rb3", "Rainbow", band(400, 470, 300, 270)),
        P("c1", "Cloud", cloud(20, 480, 1.4)), P("c2", "Cloud", cloud(590, 480, 1.4)),
        P("big", "Big heart", heart(400, 250, 135)), P("inner", "Inner heart", heart(400, 262, 70)),
        P("h1", "Little heart", heart(110, 110, 30)), P("h2", "Little heart", heart(690, 110, 30)), P("h3", "Little heart", heart(185, 235, 22)), P("h4", "Little heart", heart(615, 235, 22)),
        P("st1", "Sparkle", star(300, 60, 18)), P("st2", "Sparkle", star(500, 60, 18)),
      ],
      lines: [],
    },
    {
      id: "creation", name: "God's Wonderful World", emoji: "🌍",
      tips: ["Look at real nature for ideas: the sky is lighter near the ground!", "Mountains far away look bluish. Try a blue-purple for the back mountain.", "Use stripes for the sea so it looks like it's moving."],
      regions: [
        Rc("sky", "Sky", 0, 0, 800, 320), C("sun", "Sun", 130, 95, 52),
        P("m1", "Mountain", "M180 330L400 90L640 330Z"), P("sn1", "Snow", "M335 158L400 90L465 158L430 145L400 170L370 140Z"), P("m2", "Mountain", "M440 330L620 170L800 330Z"),
        P("sea", "Sea", "M0 320H800V440H0Z"), P("grass", "Grass", "M0 410Q200 360 420 415T800 400L800 520L0 520Z"),
        E("fish", "Fish", 520, 380, 42, 22), P("tail", "Fish tail", tri(558, 380, 596, 356, 596, 404)),
        Rc("trunk", "Tree trunk", 90, 330, 28, 110), C("t1", "Tree top", 104, 300, 54), C("t2", "Tree top", 70, 335, 34), C("t3", "Tree top", 140, 335, 34),
        P("b1", "Bird", "M560 70Q580 45 600 70Q620 45 640 70Q620 62 600 85Q580 62 560 70Z"), P("b2", "Bird", "M690 120Q705 100 720 120Q735 100 750 120Q735 114 720 132Q705 114 690 120Z"),
        ...flower("f1", 300, 470, 0.85), ...flower("f2", 640, 480, 0.75, 5),
      ],
      lines: [{ d: "M300 495V520M640 502V520" }],
    },
    {
      id: "boat", name: "Boat and Calm Sea", emoji: "⛵",
      tips: ["Storms and calm can look so different! Dark grays for the storm cloud, bright colors for the rainbow.", "Use a wavy pattern on the water to show the waves.", "The sail catches the light: try a light color and add stripes."],
      regions: [
        Rc("sky", "Sky", 0, 0, 800, 330), P("rb1", "Rainbow", band(400, 340, 330, 300)), P("rb2", "Rainbow", band(400, 340, 300, 270)), P("rb3", "Rainbow", band(400, 340, 270, 240)),
        C("sun", "Sun", 690, 85, 48), P("cl1", "Storm cloud", cloud(30, 150, 1.6)), P("cl2", "Cloud", cloud(560, 150, 1)),
        P("sea", "Sea", "M0 330H800V520H0Z"),
        Rc("mast", "Mast", 392, 150, 16, 230), P("sail1", "Big sail", tri(408, 160, 408, 360, 540, 360)), P("sail2", "Small sail", tri(392, 200, 392, 360, 300, 360)), P("flag", "Flag", tri(400, 150, 400, 110, 450, 130)),
        P("hull", "Boat", "M240 372H560L505 450H300Z"),
        P("w1", "Front wave", "M0 430Q50 400 100 430T200 430T300 430T400 430T500 430T600 430T700 430T800 430V520H0Z"),
        E("fish", "Fish", 660, 400, 30, 15, -20), P("ftail", "Fish tail", tri(686, 392, 712, 376, 710, 410)),
      ],
      lines: [{ d: "M240 372H560" }],
    },
    {
      id: "garden", name: "Happy Garden", emoji: "🌻",
      tips: ["Flowers can be any color in your imagination, even rainbow ones!", "Color the background last so you don't cover your hard work.", "Try different colors on each petal to make a rainbow flower."],
      regions: [
        Rc("sky", "Sky", 0, 0, 800, 360), C("sun", "Sun", 690, 90, 55), P("cl", "Cloud", cloud(80, 110, 1.2)),
        P("hill", "Hill", "M0 300Q200 240 420 300T800 280L800 520L0 520Z"),
        P("fp1", "Fence", "M20 410V305L40 280L60 305V410Z"), P("fp2", "Fence", "M80 410V305L100 280L120 305V410Z"), P("fp3", "Fence", "M140 410V305L160 280L180 305V410Z"),
        P("grass", "Grass", "M0 440Q200 400 420 440T800 430V520H0Z"),
        ...flower("a", 300, 330, 1.5), ...flower("b", 500, 360, 1.2), ...flower("c", 680, 330, 1), ...flower("d", 120, 470, 0.9, 5),
        E("w1", "Butterfly wing", 420, 190, 40, 28, -30), E("w2", "Butterfly wing", 470, 190, 40, 28, 30), E("w3", "Butterfly wing", 425, 225, 28, 20, 25), E("w4", "Butterfly wing", 465, 225, 28, 20, -25), Rc("body", "Butterfly body", 439, 175, 12, 62, 6),
      ],
      lines: [{ d: "M300 366V440M500 390V440M680 355V440M120 495V520" }, { d: "M442 176Q430 150 420 148M448 176Q460 150 470 148" }],
    },
    { id: "blank", name: "Blank Page", emoji: "📄", tips: ["A blank page is a big adventure! Start with a pencil sketch using the brush, then add color.", "Think about the verse. What picture does it put in your mind?"], regions: [Rc("bg", "Paper", 0, 0, 800, 520)], lines: [] },
  ];

  // Which scene fits which verse (by reference); other verses use keywords.
  const SUGGEST = {
    "PSA.56.3": "boat", "JOS.1.9": "creation", "1PE.5.7": "boat", "ISA.41.10": "boat", "DEU.31.6": "creation", "MAT.11.28": "shepherd", "PSA.34.18": "heart",
    "MAT.5.16": "lantern", "PSA.119.105": "lantern", "JHN.3.16": "heart", "1JN.4.19": "heart", "1CO.16.14": "heart", "PRO.17.17": "garden", "EPH.4.32": "garden",
    "GEN.1.1": "creation", "PSA.139.14": "creation", "PSA.118.24": "garden", "1TH.5.16": "garden", "PSA.136.1": "creation", "MAT.19.14": "garden", "LUK.6.31": "heart", "PRO.3.5": "shepherd", "PRO.15.1": "garden", "PHP.4.13": "creation",
  };
  function suggest(ref, text) {
    if (SUGGEST[ref]) return SUGGEST[ref];
    const t = (text || "").toLowerCase();
    const rules = [["lantern", /light|lamp|shine|dark/], ["shepherd", /shepherd|sheep|flock|pasture|rest/], ["boat", /afraid|fear|storm|sea|wave|peace|still/], ["heart", /love|loved|heart|kind/], ["creation", /heaven|earth|created|mountain|wonder|made/]];
    for (const [id, re] of rules) if (re.test(t)) return id;
    return "garden";
  }

  // Patterns: returns SVG <pattern> markup for a color
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  function patternSvg(id, kind, color) {
    const mark = lum(color) > 0.72 ? "rgba(0,0,0,.28)" : "rgba(255,255,255,.62)";
    const base = `<rect width="28" height="28" fill="${color}"/>`;
    const body = {
      stripes: `<path d="M-2 7H30M-2 21H30" stroke="${mark}" stroke-width="7"/>`,
      dots: `<circle cx="7" cy="7" r="4.5" fill="${mark}"/><circle cx="21" cy="21" r="4.5" fill="${mark}"/>`,
      waves: `<path d="M0 14Q7 4 14 14T28 14" stroke="${mark}" stroke-width="3.5" fill="none"/>`,
      stars: `<path d="${star(14, 14, 9, 4)}" fill="${mark}"/>`,
      checks: `<rect width="14" height="14" fill="${mark}"/><rect x="14" y="14" width="14" height="14" fill="${mark}"/>`,
    }[kind] || "";
    return `<pattern id="${id}" width="28" height="28" patternUnits="userSpaceOnUse">${base}${body}</pattern>`;
  }

  window.StudioScenes = { SCENES, suggest, patternSvg, star };
})();
