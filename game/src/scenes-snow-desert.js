// Scenes five and six: a snowy village at dusk and a desert caravan at
// sunset, the two hardest hunts. `has(id)` switches each difference on
// for the right panel only.

import {
  skyGradient, circle, ellipse, glow, sunDisc, crescentMoon, starField,
  hillBand, litWindow, house, smokePuffs, pineTree, stringLights,
  lampPost, fenceRun, signBoard, person, sittingCat, crate, barrel,
  roundRect, seededRandom, gull,
} from "./paint-kit.js";

function snowman(ctx, x, y, scarf) {
  ellipse(ctx, x, y - 6, 40, 9, "rgba(160,180,220,0.5)");
  circle(ctx, x, y - 30, 30, "#f4f8ff");
  circle(ctx, x, y - 76, 22, "#f8fbff");
  circle(ctx, x, y - 110, 16, "#ffffff");
  // Carrot nose, coal eyes and buttons.
  ctx.fillStyle = "#f08c3a";
  ctx.beginPath();
  ctx.moveTo(x + 2, y - 112);
  ctx.lineTo(x + 26, y - 108);
  ctx.lineTo(x + 2, y - 104);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x - 5, y - 116, 2.4, "#22203a");
  circle(ctx, x + 6, y - 116, 2.4, "#22203a");
  for (const dy of [-84, -70, -40, -24]) circle(ctx, x, y + dy, 2.8, "#33304a");
  // Scarf with a hanging tail.
  ctx.fillStyle = scarf;
  roundRect(ctx, x - 17, y - 98, 34, 11, 5);
  ctx.fill();
  roundRect(ctx, x + 8, y - 92, 11, 30, 4);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillRect(x + 8, y - 70, 11, 4);
  // Twig arms and a top hat.
  ctx.strokeStyle = "#6e4a30";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 80); ctx.lineTo(x - 46, y - 102);
  ctx.moveTo(x - 38, y - 95); ctx.lineTo(x - 44, y - 108);
  ctx.moveTo(x + 18, y - 80); ctx.lineTo(x + 44, y - 66);
  ctx.stroke();
  ctx.fillStyle = "#33304a";
  ctx.fillRect(x - 15, y - 140, 30, 20);
  ctx.fillRect(x - 21, y - 122, 42, 5);
  ctx.fillStyle = "#c94f42";
  ctx.fillRect(x - 15, y - 128, 30, 6);
}

function giftBox(ctx, x, y, size, box, ribbon) {
  ctx.fillStyle = box;
  ctx.fillRect(x, y - size, size, size);
  ctx.fillStyle = ribbon;
  ctx.fillRect(x + size / 2 - 3, y - size, 6, size);
  ctx.fillRect(x, y - size + size / 2 - 3, size, 6);
  ctx.strokeStyle = ribbon;
  ctx.lineWidth = 3;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(x + size / 2 + s * 7, y - size - 4, 7, 4.4, s * 0.5, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function paintSnowVillage(ctx, t, has) {
  skyGradient(ctx, [[0, "#2c2a5c"], [0.45, "#5c4a7d"], [0.72, "#c47a8c"], [1, "#e8a88c"]]);
  starField(ctx, 201, 70, 180, t);
  crescentMoon(ctx, 540, 62, 20, "#f6ead2", "#3a3468");
  hillBand(ctx, 300, 58, "#8d9cc4", 71);
  hillBand(ctx, 348, 40, "#c4d2ec", 72);
  // Cabins with snowy roofs.
  house(ctx, 36, 252, 128, 118, "#8c5a44", "#5d4030", 81,
    { snowRoof: true, chimney: true, door: "#5d6e8c", frame: "#4c3423" });
  house(ctx, 236, 232, 142, 138, "#a06a4a", "#6e4a30", 82,
    { snowRoof: true, chimney: true, door: "#7a3a3a", frame: "#4c3423" });
  house(ctx, 430, 262, 112, 108, "#7d5a68", "#4c3a4a", 83,
    { snowRoof: true, door: "#2e6e6e", frame: "#3c2e38" });
  if (!has("smoke")) smokePuffs(ctx, 340, 196, t);
  smokePuffs(ctx, 138, 214, t + 0.4);
  // The window whose lamp goes out, and the wreath that vanishes.
  litWindow(ctx, 262, 262, 20, 27, !has("window"), "#4c3423");
  if (!has("wreath")) {
    ctx.strokeStyle = "#3f7d44";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(307, 322, 13, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, 307 + Math.cos(a) * 13, 322 + Math.sin(a) * 13, 3, "#e05252");
    }
    circle(ctx, 307, 336, 4, "#f2b04e");
  }
  // Snowy pines; one gains a star.
  pineTree(ctx, 196, 380, 1.15, "#2e5248", true);
  pineTree(ctx, 408, 386, 0.95, "#33594e", true);
  pineTree(ctx, 566, 392, 1.3, "#2a4a42", true);
  pineTree(ctx, 20, 400, 0.9, "#33594e", true);
  if (has("star")) {
    glow(ctx, 566, 262, 30, "rgba(255,215,110,0.65)");
    ctx.fillStyle = "#ffd76e";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 6 : 14;
      const px = 566 + Math.cos(a) * r;
      const py = 262 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  // Snow ground and frozen pond.
  ctx.fillStyle = "#e8eefc";
  ctx.fillRect(0, 368, 600, 132);
  ctx.fillStyle = "rgba(160,180,220,0.35)";
  ellipse(ctx, 120, 402, 130, 16, "rgba(160,180,220,0.35)");
  ellipse(ctx, 470, 392, 120, 14, "rgba(160,180,220,0.3)");
  const pond = ctx.createRadialGradient(430, 452, 10, 430, 452, 150);
  pond.addColorStop(0, "#cfe4f8");
  pond.addColorStop(1, "#8fb8dd");
  ctx.fillStyle = pond;
  ctx.beginPath();
  ctx.ellipse(430, 456, 148, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 2;
  for (const [x, y, w] of [[340, 446, 60], [420, 466, 84], [486, 444, 52]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y + 7, x + w, y);
    ctx.stroke();
  }
  person(ctx, 452, 462, 0.8, "#8c5a9e", "#f2b04e", "#f0c297");
  // Garland lights between the lamps.
  lampPost(ctx, 92, 452, 0.9, t);
  lampPost(ctx, 512, 448, 0.9, t + 1);
  stringLights(ctx, 92, 366, 512, 362, 56, 15, ["#ffd76e", "#e05252", "#7fd4c1", "#f2a7c3"], t);
  // Bird feeder with its visitor.
  ctx.fillStyle = "#6e4a30";
  ctx.fillRect(356, 392, 6, 58);
  ctx.fillStyle = "#b5523c";
  ctx.beginPath();
  ctx.moveTo(338, 392); ctx.lineTo(359, 372); ctx.lineTo(380, 392);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(344, 392, 30, 16);
  if (!has("bird")) {
    ellipse(ctx, 359, 366, 11, 8, "#e05252");
    circle(ctx, 368, 359, 6.5, "#e05252");
    ctx.fillStyle = "#f2b04e";
    ctx.beginPath();
    ctx.moveTo(374, 359); ctx.lineTo(382, 361); ctx.lineTo(374, 363);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, 356, 367, 7, 4.5, "#b53a3a");
  }
  fenceRun(ctx, 8, 470, 150, "#8d9cc4", 28);
  // Sled, gifts, snowman and sign.
  ctx.strokeStyle = has("sled") ? "#2e8c8c" : "#c94f42";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(66, 478);
  ctx.lineTo(150, 478);
  ctx.quadraticCurveTo(168, 478, 166, 462);
  ctx.stroke();
  ctx.fillStyle = "#a97a4e";
  for (let i = 0; i < 4; i++) ctx.fillRect(74 + i * 20, 464, 15, 6);
  ctx.fillRect(78, 470, 6, 8);
  ctx.fillRect(140, 470, 6, 8);
  giftBox(ctx, 96, 464, 30, "#2e7a8c", "#ffd76e");
  giftBox(ctx, 128, 464, 22, has("gift") ? "#8c5a9e" : "#c94f42", "#f6ead2");
  snowman(ctx, 252, 488, has("scarf") ? "#2e8c8c" : "#e05252");
  sittingCat(ctx, 196, 488, 0.8, "#4a4668", "#e05252");
  signBoard(ctx, 556, 430, 40, 30, "#5d6e8c", has("sign") ? "★" : "❄");
  // Falling snow.
  const rnd = seededRandom(88);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  for (let i = 0; i < 70; i++) {
    const x = (rnd() * 600 + Math.sin(t + i) * 6 + 600) % 600;
    const y = (rnd() * 500 + t * (14 + rnd() * 18)) % 500;
    circle(ctx, x, y, 1.4 + rnd() * 1.8, "rgba(255,255,255,0.8)");
  }
}

function camel(ctx, x, y, scale, blanket, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * flip, scale);
  ctx.fillStyle = "#c49a68";
  // Legs with knobbly knees.
  for (const lx of [-38, -24, 26, 40]) {
    ctx.fillRect(lx - 4, -52, 8, 30);
    ctx.fillRect(lx - 4, -26, 8, 26);
    ellipse(ctx, lx + 2, -1, 8, 3.4, "#a87f52");
  }
  // Body and two humps.
  ellipse(ctx, 0, -66, 52, 24, "#cfa878");
  ellipse(ctx, -20, -88, 20, 15, "#cfa878");
  ellipse(ctx, 18, -88, 20, 15, "#cfa878");
  // Curved neck and head.
  ctx.strokeStyle = "#cfa878";
  ctx.lineWidth = 17;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(44, -74);
  ctx.quadraticCurveTo(66, -96, 62, -126);
  ctx.stroke();
  ellipse(ctx, 70, -130, 15, 9, "#cfa878");
  circle(ctx, 74, -134, 2.6, "#33304a");
  ellipse(ctx, 58, -140, 5, 7, "#b58a5c");
  ctx.strokeStyle = "#a87f52";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(80, -124);
  ctx.quadraticCurveTo(86, -120, 82, -116);
  ctx.stroke();
  // Tail.
  ctx.strokeStyle = "#b58a5c";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-50, -74);
  ctx.quadraticCurveTo(-60, -50, -56, -30);
  ctx.stroke();
  circle(ctx, -56, -27, 5, "#8a6a44");
  // Saddle blanket with a woven pattern.
  ctx.fillStyle = blanket;
  roundRect(ctx, -26, -96, 52, 38, 6);
  ctx.fill();
  ctx.fillStyle = "rgba(255,243,207,0.85)";
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(-16 + i * 11, -77);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-3.4, -3.4, 6.8, 6.8);
    ctx.restore();
  }
  ctx.strokeStyle = "#ffd76e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-26, -62); ctx.lineTo(26, -62);
  ctx.stroke();
  ctx.restore();
}

function tent(ctx, x, y, w, h, canvas, flap) {
  ctx.fillStyle = canvas;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x - w * 0.18, y - h * 0.72, x, y - h);
  ctx.quadraticCurveTo(x + w * 0.18, y - h * 0.72, x + w / 2, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(122,82,48,0.5)";
  ctx.lineWidth = 2.4;
  for (const f of [-0.32, -0.16, 0.16, 0.32]) {
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.quadraticCurveTo(x + f * w * 0.8, y - h * 0.5, x + f * w * 1.5, y);
    ctx.stroke();
  }
  // Door flap.
  ctx.fillStyle = flap;
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.quadraticCurveTo(x, y - h * 0.52, x + 20, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(40,24,30,0.85)";
  ctx.beginPath();
  ctx.moveTo(x - 11, y);
  ctx.quadraticCurveTo(x, y - h * 0.4, x + 11, y);
  ctx.closePath();
  ctx.fill();
  // Pennant and guy ropes.
  ctx.strokeStyle = "#6e4a30";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - h); ctx.lineTo(x, y - h - 26);
  ctx.stroke();
  ctx.fillStyle = "#e05252";
  ctx.beginPath();
  ctx.moveTo(x, y - h - 26);
  ctx.lineTo(x + 24, y - h - 19);
  ctx.lineTo(x, y - h - 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(90,64,40,0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.42, y - h * 0.3); ctx.lineTo(x - w * 0.62, y);
  ctx.moveTo(x + w * 0.42, y - h * 0.3); ctx.lineTo(x + w * 0.62, y);
  ctx.stroke();
}

function palmTree(ctx, x, y, scale, coconuts, t) {
  ctx.strokeStyle = "#8a6a44";
  ctx.lineWidth = 11 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 14 * scale, y - 70 * scale, x + 34 * scale, y - 128 * scale);
  ctx.stroke();
  ctx.strokeStyle = "rgba(90,64,40,0.6)";
  ctx.lineWidth = 2.4 * scale;
  for (let i = 1; i < 6; i++) {
    const px = x + i * 6 * scale;
    const py = y - i * 21 * scale;
    ctx.beginPath();
    ctx.moveTo(px - 6 * scale, py);
    ctx.lineTo(px + 6 * scale, py - 4 * scale);
    ctx.stroke();
  }
  const topX = x + 34 * scale;
  const topY = y - 128 * scale;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.08 + i * 0.14) + Math.sin(t * 1.2 + i) * 0.02;
    const ex = topX + Math.cos(a) * -78 * scale;
    const ey = topY - Math.sin(a) * 44 * scale + 26 * scale;
    ctx.strokeStyle = i % 2 ? "#4e8c4a" : "#5da355";
    ctx.lineWidth = 6 * scale;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + (ex - topX) * 0.55, topY - 34 * scale, ex, ey);
    ctx.stroke();
  }
  if (coconuts) {
    circle(ctx, topX - 8 * scale, topY + 8 * scale, 7 * scale, "#7a5230");
    circle(ctx, topX + 7 * scale, topY + 10 * scale, 6.4 * scale, "#8a5f3d");
    circle(ctx, topX, topY + 15 * scale, 6 * scale, "#6e4a30");
  }
}

function cactus(ctx, x, y, scale, flowerColor) {
  ctx.fillStyle = "#4e8c5a";
  roundRect(ctx, x - 11 * scale, y - 92 * scale, 22 * scale, 92 * scale, 11 * scale);
  ctx.fill();
  roundRect(ctx, x - 30 * scale, y - 66 * scale, 13 * scale, 34 * scale, 6 * scale);
  ctx.fill();
  ctx.fillRect(x - 24 * scale, y - 42 * scale, 16 * scale, 11 * scale);
  roundRect(ctx, x + 18 * scale, y - 78 * scale, 13 * scale, 38 * scale, 6 * scale);
  ctx.fill();
  ctx.fillRect(x + 8 * scale, y - 50 * scale, 16 * scale, 11 * scale);
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 2;
  for (const dx of [-5, 0, 5]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * scale, y - 86 * scale);
    ctx.lineTo(x + dx * scale, y - 8 * scale);
    ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * 8 * scale, y - 96 * scale + Math.sin(a) * 8 * scale, 6 * scale, flowerColor);
  }
  circle(ctx, x, y - 96 * scale, 4.4 * scale, "#fff3cf");
}

function clayJar(ctx, x, y, scale, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 9 * scale, y - 46 * scale);
  ctx.quadraticCurveTo(x - 24 * scale, y - 30 * scale, x - 19 * scale, y - 8 * scale);
  ctx.quadraticCurveTo(x - 14 * scale, y, x, y);
  ctx.quadraticCurveTo(x + 14 * scale, y, x + 19 * scale, y - 8 * scale);
  ctx.quadraticCurveTo(x + 24 * scale, y - 30 * scale, x + 9 * scale, y - 46 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 11 * scale, y - 52 * scale, 22 * scale, 8 * scale);
  ctx.strokeStyle = "rgba(255,243,207,0.8)";
  ctx.lineWidth = 2.6 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 19 * scale, y - 24 * scale);
  ctx.quadraticCurveTo(x, y - 17 * scale, x + 19 * scale, y - 24 * scale);
  ctx.stroke();
}

function paintDesertCaravan(ctx, t, has) {
  skyGradient(ctx, [[0, "#3a2e5c"], [0.34, "#a85a6e"], [0.58, "#e8875d"], [0.78, "#f2b04e"], [1, "#f2b04e"]]);
  starField(ctx, 301, 46, 120, t);
  sunDisc(ctx, has("sun") ? 118 : 118, has("sun") ? 196 : 150, 40, "#ffdf8e", "rgba(255,170,80,0.5)");
  gull(ctx, 330, 84, 0.9, "#3c2e4a", t * 2.4);
  gull(ctx, 420, 112, 0.75, "#3c2e4a", t * 2.4 + 2);
  if (!has("birds")) gull(ctx, 378, 64, 1, "#2e2440", t * 2.4 + 1);
  // Layered dunes.
  const dune = (baseY, amp, color, seed) => {
    const rnd = seededRandom(seed);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 500);
    ctx.lineTo(0, baseY);
    for (let x = 0; x <= 600; x += 100) {
      ctx.quadraticCurveTo(x + 50, baseY - amp * (0.5 + rnd()), x + 100, baseY - amp * rnd() * 0.4);
    }
    ctx.lineTo(600, 500);
    ctx.closePath();
    ctx.fill();
  };
  dune(308, 54, "#d98a5d", 91);
  dune(362, 44, "#e8a468", 92);
  dune(428, 34, "#f0bc7d", 93);
  // Distant caravan silhouettes on the ridge.
  camel(ctx, 486, 318, 0.34, "#8c4a56", -1);
  camel(ctx, 404, 326, 0.28, "#5d5a8c", -1);
  // Camp: tents, camels, people.
  tent(ctx, 138, 428, 190, 128, "#f2e2c4", has("tent") ? "#2e8c8c" : "#c94f42");
  tent(ctx, 330, 404, 132, 92, "#e8d2ae", "#7a5a9e");
  camel(ctx, 292, 462, 0.92, has("blanket") ? "#2e8c8c" : "#c94f42", 1);
  camel(ctx, 452, 446, 0.66, "#7a5a9e", -1);
  person(ctx, 196, 470, 0.9, "#8c4a56", "#f6ead2", "#c98a5e");
  person(ctx, 384, 478, 0.84, "#2e6e7a", "#e8b64c", "#8a5a3c");
  // Oasis pond and palms.
  const pond = ctx.createRadialGradient(508, 466, 8, 508, 466, 96);
  pond.addColorStop(0, "#7fd4c1");
  pond.addColorStop(1, "#3a8ca8");
  ctx.fillStyle = pond;
  ctx.beginPath();
  ctx.ellipse(508, 468, 92, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 2;
  for (const [x, y, w] of [[452, 460, 46], [508, 476, 58]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y + 5, x + w, y);
    ctx.stroke();
  }
  ellipse(ctx, 470, 464, 15, 6, "#4e9e6a");
  ellipse(ctx, 540, 472, 13, 5.4, "#4e9e6a");
  if (has("lily")) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ellipse(ctx, 470 + Math.cos(a) * 8, 460 + Math.sin(a) * 4, 7, 4, "#f2a7c3");
    }
    circle(ctx, 470, 460, 3.6, "#ffd76e");
  }
  palmTree(ctx, 492, 452, 1.05, !has("coconuts"), t);
  palmTree(ctx, 566, 446, 0.78, true, t + 1);
  // Lantern pole and string of lights over the camp.
  ctx.fillStyle = "#6e4a30";
  ctx.fillRect(420, 330, 6, 118);
  ctx.fillRect(112, 318, 6, 116);
  stringLights(ctx, 115, 322, 423, 334, 40, 11, ["#ffd76e", "#e87a5d", "#7fd4c1"], t);
  if (!has("lantern")) {
    ctx.strokeStyle = "#4c3423";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(423, 334); ctx.lineTo(423, 352); ctx.stroke();
    glow(ctx, 423, 368, 40, "rgba(255,190,90,0.45)");
    circle(ctx, 423, 368, 13, "#f2b04e");
    ctx.strokeStyle = "rgba(90,40,20,0.55)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(423, 368, 7, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Foreground: rug, jars, crates, cactus.
  ctx.save();
  ctx.translate(238, 478);
  ctx.transform(1, 0, -0.28, 0.42, 0, 0);
  ctx.fillStyle = has("rug") ? "#2e6e7a" : "#a83a4a";
  ctx.fillRect(-74, -30, 148, 60);
  ctx.strokeStyle = "#ffd76e";
  ctx.lineWidth = 4;
  ctx.strokeRect(-66, -22, 132, 44);
  ctx.fillStyle = "rgba(255,243,207,0.9)";
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.translate(-48 + i * 24, 0);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  }
  ctx.restore();
  clayJar(ctx, 548, 438, 0.9, "#b5523c");
  if (has("jar")) clayJar(ctx, 584, 442, 0.72, "#2e7a8c");
  else crate(ctx, 562, 442, 32, "#b58a5c");
  crate(ctx, 40, 492, 36);
  barrel(ctx, 92, 492, 0.85, "#8a5f3d");
  cactus(ctx, 56, 446, 0.92, has("cactus") ? "#f2b04e" : "#e87a9e");
  sittingCat(ctx, 150, 492, 0.8, "#8a6a8c", "#ffd76e");
  const rnd = seededRandom(95);
  ctx.strokeStyle = "#c98a4e";
  ctx.lineWidth = 2;
  for (let i = 0; i < 30; i++) {
    const x = rnd() * 600;
    const y = 448 + rnd() * 48;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rnd() - 0.5) * 10, y - 8 - rnd() * 8);
    ctx.stroke();
  }
}

export const snowScene = {
  id: "snow",
  name: "Snowy Village Dusk",
  sub: "Cabins, garlands and a snowman",
  seconds: 210,
  paint: paintSnowVillage,
  diffs: [
    { id: "scarf", x: 252, y: 398, r: 36, label: "The snowman changed scarves" },
    { id: "smoke", x: 346, y: 168, r: 40, label: "Chimney smoke stopped" },
    { id: "wreath", x: 307, y: 322, r: 30, label: "The door wreath vanished" },
    { id: "gift", x: 139, y: 448, r: 32, label: "A gift changed color" },
    { id: "star", x: 566, y: 262, r: 34, label: "A star topped the pine" },
    { id: "window", x: 272, y: 276, r: 30, label: "A cabin window went dark" },
    { id: "sled", x: 112, y: 472, r: 38, label: "The sled changed color" },
    { id: "bird", x: 361, y: 362, r: 32, label: "The feeder bird flew away" },
    { id: "sign", x: 576, y: 445, r: 32, label: "The village sign changed" },
  ],
};

export const desertScene = {
  id: "desert",
  name: "Desert Caravan Sunset",
  sub: "Camels, tents and an oasis",
  seconds: 225,
  paint: paintDesertCaravan,
  diffs: [
    { id: "sun", x: 118, y: 172, r: 48, label: "The sun sank lower" },
    { id: "blanket", x: 292, y: 378, r: 42, label: "A saddle blanket changed color" },
    { id: "tent", x: 138, y: 392, r: 40, label: "A tent flap changed color" },
    { id: "coconuts", x: 528, y: 326, r: 38, label: "The coconuts fell" },
    { id: "lantern", x: 423, y: 368, r: 32, label: "A camp lantern went out" },
    { id: "rug", x: 238, y: 478, r: 42, label: "The rug changed color" },
    { id: "cactus", x: 56, y: 360, r: 36, label: "The cactus flower changed" },
    { id: "birds", x: 378, y: 64, r: 34, label: "A bird left the flock" },
    { id: "jar", x: 578, y: 420, r: 36, label: "A crate became a jar" },
    { id: "lily", x: 470, y: 460, r: 32, label: "A lily bloomed on the pond" },
  ],
};
