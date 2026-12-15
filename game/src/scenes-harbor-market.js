// Scenes one and two: a harbor at dawn and a lantern night market.
// Each painter draws the same picture for both panels; `has(id)` is true
// only on the right panel, where that scene's differences switch on.

import {
  skyGradient, circle, ellipse, glow, sunDisc, crescentMoon, starField,
  cloud, hillBand, gull, litWindow, house, roundTree, paperLantern,
  stringLights, bunting, lampPost, crate, barrel, person, sittingCat,
  flagOnPole, boat, waterSparkle, roundRect, seededRandom, signBoard,
} from "./paint-kit.js";

function lighthouse(ctx, x, baseY, stripe) {
  // Rock.
  ctx.fillStyle = "#5a5568";
  ctx.beginPath();
  ctx.moveTo(x - 52, baseY + 26);
  ctx.quadraticCurveTo(x - 30, baseY - 14, x - 6, baseY - 8);
  ctx.quadraticCurveTo(x + 34, baseY - 18, x + 54, baseY + 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.moveTo(x - 52, baseY + 26);
  ctx.quadraticCurveTo(x - 30, baseY - 14, x - 6, baseY - 8);
  ctx.lineTo(x - 2, baseY + 26);
  ctx.closePath();
  ctx.fill();
  // Tapered tower with painted bands.
  const topY = baseY - 178;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 26, baseY);
  ctx.lineTo(x - 17, topY);
  ctx.lineTo(x + 17, topY);
  ctx.lineTo(x + 26, baseY);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = "#f6efe2";
  ctx.fillRect(x - 28, topY, 56, baseY - topY);
  ctx.fillStyle = stripe;
  for (let i = 0; i < 3; i++) ctx.fillRect(x - 28, topY + 26 + i * 56, 56, 28);
  ctx.fillStyle = "rgba(0,0,0,0.14)";
  ctx.fillRect(x + 8, topY, 20, baseY - topY);
  ctx.restore();
  litWindow(ctx, x - 7, topY + 62, 14, 18, true, "#4a3428");
  // Lamp room and cap.
  ctx.fillStyle = "#33304a";
  ctx.fillRect(x - 20, topY - 8, 40, 8);
  glow(ctx, x, topY - 24, 58, "rgba(255,214,110,0.5)");
  ctx.fillStyle = "#ffd76e";
  ctx.fillRect(x - 13, topY - 36, 26, 26);
  ctx.strokeStyle = "#33304a";
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 13, topY - 36, 26, 26);
  ctx.beginPath();
  ctx.moveTo(x, topY - 36); ctx.lineTo(x, topY - 10);
  ctx.stroke();
  ctx.fillStyle = "#33304a";
  ctx.beginPath();
  ctx.moveTo(x - 19, topY - 36);
  ctx.lineTo(x, topY - 58);
  ctx.lineTo(x + 19, topY - 36);
  ctx.closePath();
  ctx.fill();
}

function paintHarbor(ctx, t, has) {
  skyGradient(ctx, [[0, "#7fb2dd"], [0.34, "#f2c48d"], [0.58, "#f7d9a8"], [1, "#f7d9a8"]]);
  sunDisc(ctx, 92, 92, 30, "#ffdf8e", "rgba(255,190,90,0.45)");
  cloud(ctx, 210, 66, 0.9, "rgba(255,244,226,0.92)");
  cloud(ctx, 400, 48, 0.7, "rgba(255,244,226,0.85)");
  cloud(ctx, 520, 96, 0.62, "rgba(255,238,214,0.8)");
  hillBand(ctx, 252, 46, "#8fa8bf", 41);
  hillBand(ctx, 286, 34, "#6f8fab", 42);
  // Gulls over the water; one of them is a difference.
  gull(ctx, 262, 118, 1, "#40506b", t * 3);
  gull(ctx, 392, 140, 0.8, "#40506b", t * 3 + 2);
  gull(ctx, 168, 152, 0.72, "#54677f", t * 3 + 4);
  if (!has("gull")) gull(ctx, 330, 82, 1.05, "#33415c", t * 3 + 1);
  // Harbor houses along the quay.
  house(ctx, 8, 214, 96, 108, "#f2d5ae", "#b5523c", 11, { door: "#7a4a2b" });
  house(ctx, 112, 226, 84, 96, "#e8b7a0", "#8c4a56", 12, { door: "#5d6e8c" });
  house(ctx, 204, 208, 92, 114, "#f6e3bb", "#a85f38", 13, { door: "#7a4a2b", chimney: true });
  house(ctx, 304, 230, 78, 92, "#d9c6e8", "#5d5a8c", 14, { door: "#8c4a56" });
  house(ctx, 388, 240, 66, 82, "#f2d5ae", "#b5523c", 15, { door: "#5d6e8c" });
  // The window whose lamp goes out on the right panel.
  litWindow(ctx, 140, 246, 18, 24, !has("window"), "#4a3428");
  bunting(ctx, 20, 196, 196, 210, 26, ["#e05252", "#f2b04e", "#4e9e8c", "#5d7fc4"]);
  bunting(ctx, 210, 192, 386, 214, 24, ["#4e9e8c", "#e05252", "#f2b04e", "#8c6fc4"]);
  roundTree(ctx, 470, 322, 0.72, "#5d8f5a");
  lighthouse(ctx, 528, 322, has("stripes") ? "#2e8c8c" : "#c94f42");
  // Quay wall and sea.
  ctx.fillStyle = "#7a6a5c";
  ctx.fillRect(0, 320, 600, 16);
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  for (let x = 0; x < 600; x += 44) ctx.fillRect(x, 320, 3, 16);
  const sea = ctx.createLinearGradient(0, 336, 0, 500);
  sea.addColorStop(0, "#4e8fa8");
  sea.addColorStop(1, "#2e5f7d");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 336, 600, 164);
  waterSparkle(ctx, 77, 348, 492, t, "rgba(255,226,170,0.55)");
  // Sun path on the water.
  ctx.fillStyle = "rgba(255,205,110,0.20)";
  ctx.beginPath();
  ctx.moveTo(70, 336); ctx.lineTo(118, 336); ctx.lineTo(150, 500); ctx.lineTo(30, 500);
  ctx.closePath();
  ctx.fill();
  boat(ctx, 168, 408, 0.94, "#8c4a3a", has("sail") ? "#e87a5d" : "#f6ead2", t);
  boat(ctx, 408, 428, 0.72, "#3a6e8c", "#f2d5ae", t + 2);
  boat(ctx, 300, 372, 0.46, "#5d7a4e", "#ffffff", t + 4);
  // Buoy bobbing by the lighthouse rocks.
  const buoyY = 448 + Math.sin(t * 1.8) * 3;
  ctx.fillStyle = "#e05252";
  ctx.beginPath();
  ctx.moveTo(512, buoyY); ctx.lineTo(528, buoyY); ctx.lineTo(524, buoyY - 22); ctx.lineTo(516, buoyY - 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(514, buoyY - 14, 12, 5);
  // Foreground dock with crates, barrels, lamps and the harbor cat.
  ctx.fillStyle = "#8a6a4a";
  ctx.fillRect(0, 458, 392, 14);
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  for (let x = 6; x < 392; x += 34) ctx.fillRect(x, 458, 3, 14);
  ctx.fillStyle = "#6e5238";
  for (const px of [26, 150, 268, 368]) ctx.fillRect(px, 472, 12, 28);
  crate(ctx, 22, 458, 40);
  crate(ctx, 64, 458, 32);
  crate(ctx, 34, 418, 30);
  if (has("barrel")) barrel(ctx, 122, 458, 0.95, "#7a5a8c", "#3c2e4a");
  else crate(ctx, 104, 458, 36, "#b58a5c");
  barrel(ctx, 168, 458, 0.9);
  barrel(ctx, 198, 458, 0.78, "#9c7046");
  lampPost(ctx, 248, 458, 0.82, t);
  if (!has("cat")) sittingCat(ctx, 308, 458, 0.95, "#e8975a", "#2e8c8c");
  flagOnPole(ctx, 362, 458, 96, has("flag") ? "#2e8c8c" : "#e05252", t,
    has("flag") ? "pennant" : "rect");
  person(ctx, 228, 458, 0.78, "#4e7a9e", "#f2b04e");
}

function stripedAwning(ctx, x, y, w, colorA, colorB) {
  const stripeW = w / 8;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? colorB : colorA;
    ctx.beginPath();
    ctx.moveTo(x + i * stripeW, y);
    ctx.lineTo(x + (i + 1) * stripeW, y);
    ctx.lineTo(x + (i + 1) * stripeW + 7, y + 30);
    ctx.lineTo(x + i * stripeW - 3, y + 30);
    ctx.closePath();
    ctx.fill();
    circle(ctx, x + i * stripeW + stripeW / 2 + 2, y + 31, stripeW / 2, i % 2 ? colorB : colorA);
  }
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.fillRect(x - 3, y + 27, w + 12, 5);
}

function fruitPile(ctx, x, y, color, seed) {
  const rnd = seededRandom(seed);
  ellipse(ctx, x, y + 6, 44, 10, "#7a5230");
  const rows = [6, 5, 3];
  rows.forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const fx = x - (n - 1) * 11 + i * 22 + (rnd() - 0.5) * 3;
      const fy = y - row * 15;
      circle(ctx, fx, fy, 10.5, color);
      circle(ctx, fx - 3.4, fy - 3.4, 3.2, "rgba(255,255,255,0.45)");
      ctx.strokeStyle = "#4a6b3a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx, fy - 9);
      ctx.quadraticCurveTo(fx + 4, fy - 14, fx + 8, fy - 13);
      ctx.stroke();
    }
  });
}

function stall(ctx, x, w, awningA, t) {
  ctx.fillStyle = "#6e4a30";
  ctx.fillRect(x + 4, 226, 8, 196);
  ctx.fillRect(x + w - 12, 226, 8, 196);
  ctx.fillStyle = "rgba(40,28,52,0.55)";
  ctx.fillRect(x + 10, 232, w - 20, 118);
  stripedAwning(ctx, x - 6, 196, w + 12, awningA, "#f6ead2");
  // Counter with a cloth front.
  ctx.fillStyle = "#8a5f3d";
  ctx.fillRect(x - 2, 352, w + 4, 16);
  ctx.fillStyle = awningA;
  ctx.fillRect(x + 4, 368, w - 8, 54);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  for (let sx = x + 14; sx < x + w - 8; sx += 26) ctx.fillRect(sx, 368, 7, 54);
  paperLantern(ctx, x + 26, 262, 13, "#e87a5d", t);
  paperLantern(ctx, x + w - 26, 262, 13, "#f2b04e", t + 1);
}

function paintNightMarket(ctx, t, has) {
  skyGradient(ctx, [[0, "#1b1e42"], [0.5, "#33265c"], [1, "#4a2e5c"]]);
  starField(ctx, 99, 90, 210, t);
  if (has("moon")) sunDisc(ctx, 522, 68, 24, "#f6ead2", "rgba(246,234,210,0.35)");
  else crescentMoon(ctx, 522, 68, 24, "#f6ead2", "#232050");
  // Rooftop silhouettes behind the stalls.
  ctx.fillStyle = "#241d42";
  for (const [x, w, h] of [[-10, 130, 120], [120, 110, 96], [300, 140, 128], [452, 160, 104]]) {
    ctx.fillRect(x, 300 - h, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 8, 300 - h);
    ctx.lineTo(x + w / 2, 300 - h - 40);
    ctx.lineTo(x + w + 8, 300 - h);
    ctx.closePath();
    ctx.fill();
  }
  const rnd = seededRandom(7);
  for (let i = 0; i < 26; i++) {
    litWindow(ctx, 12 + rnd() * 560, 196 + rnd() * 76, 11, 15, rnd() > 0.35, "#191430");
  }
  stringLights(ctx, -6, 96, 300, 70, 52, 13, ["#ffd76e", "#e87a5d", "#7fd4c1", "#f2a7c3"], t);
  stringLights(ctx, 300, 70, 606, 104, 52, 13, ["#7fd4c1", "#ffd76e", "#f2a7c3", "#e87a5d"], t + 1);
  stringLights(ctx, -6, 156, 606, 146, 64, 17, ["#f2a7c3", "#ffd76e", "#e87a5d", "#7fd4c1"], t + 2);
  // The big lantern that vanishes on the right panel.
  ctx.strokeStyle = "rgba(20,16,36,0.9)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(300, 92); ctx.lineTo(300, 112); ctx.stroke();
  if (!has("lantern")) paperLantern(ctx, 300, 130, 19, "#e05252", t);
  // Ground: warm cobbles.
  ctx.fillStyle = "#4a3550";
  ctx.fillRect(0, 420, 600, 80);
  ctx.strokeStyle = "rgba(255,220,180,0.13)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    for (let x = (row % 2) * 34; x < 600; x += 68) {
      ctx.beginPath();
      ctx.ellipse(x + 32, 438 + row * 24, 30, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  glow(ctx, 300, 420, 330, "rgba(255,180,90,0.14)");
  // Three stalls.
  stall(ctx, 28, 176, has("awning") ? "#2e8c8c" : "#c94f42", t);
  stall(ctx, 222, 166, "#7a5a9e", t + 1);
  stall(ctx, 406, 170, "#2e7a8c", t + 2);
  // Left stall: oranges and jars.
  fruitPile(ctx, 84, 338, "#f08c3a", 21);
  for (let i = 0; i < 4; i++) {
    const jx = 142 + i * 17;
    ctx.fillStyle = ["#c94f42", "#f2b04e", "#7a9e4e", "#8c5a9e"][i];
    roundRect(ctx, jx, 322, 13, 28, 4);
    ctx.fill();
    ctx.fillStyle = "#5d4030";
    ctx.fillRect(jx + 1, 317, 11, 6);
  }
  // Middle stall: steaming pot, bowl stack, hanging sign.
  ctx.fillStyle = "#3c3a52";
  roundRect(ctx, 246, 318, 56, 34, 8);
  ctx.fill();
  ellipse(ctx, 274, 318, 28, 7, "#f2d5ae");
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    const sx = 258 + i * 16;
    const sway = Math.sin(t * 2 + i * 2) * 4;
    ctx.beginPath();
    ctx.moveTo(sx, 306);
    ctx.quadraticCurveTo(sx + 7 + sway, 290, sx + sway, 272);
    ctx.stroke();
  }
  const bowls = has("bowls") ? 5 : 3;
  for (let i = 0; i < bowls; i++) {
    ctx.fillStyle = i % 2 ? "#7fd4c1" : "#f6ead2";
    ctx.beginPath();
    ctx.ellipse(356, 346 - i * 11, 19, 8, 0, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = "rgba(60,50,80,0.5)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(356, 346 - i * 11, 19, 8, 0, 0, Math.PI);
    ctx.stroke();
  }
  signBoard(ctx, 276, 238, 58, 40, "#8c4a56", has("sign") ? "☾" : "★");
  // Right stall: the fruit that changes, bread and bottles.
  fruitPile(ctx, 462, 338, has("fruit") ? "#8fc94e" : "#e05252", 22);
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 524 + (i % 2) * 22, 340 - Math.floor(i / 2) * 15, 17, 9, "#e0aa62");
    ctx.strokeStyle = "rgba(122,82,48,0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(514 + (i % 2) * 22, 336 - Math.floor(i / 2) * 15);
    ctx.lineTo(534 + (i % 2) * 22, 336 - Math.floor(i / 2) * 15);
    ctx.stroke();
  }
  // Shoppers, a cat, crates and the stool that appears.
  person(ctx, 206, 472, 0.92, "#4e7a9e", has("hat") ? "#8c5a9e" : "#f2b04e");
  person(ctx, 402, 478, 0.86, "#b5523c", "#2e8c8c", "#c98a5e");
  person(ctx, 96, 484, 0.8, "#5d8f5a", "#e87a5d", "#8a5a3c");
  sittingCat(ctx, 316, 486, 0.85, "#4a4668", "#ffd76e");
  crate(ctx, 140, 488, 34);
  crate(ctx, 436, 490, 30, "#b58a5c");
  if (has("stool")) {
    ctx.fillStyle = "#a97a4e";
    roundRect(ctx, 506, 440, 40, 9, 4);
    ctx.fill();
    ctx.fillStyle = "#7a5230";
    ctx.fillRect(512, 449, 6, 30);
    ctx.fillRect(534, 449, 6, 30);
  } else {
    barrel(ctx, 526, 486, 0.9, "#6e5a8c", "#33265c");
  }
}

export const harborScene = {
  id: "harbor",
  name: "Harbor at Dawn",
  sub: "Gulls, sails and a lighthouse",
  seconds: 150,
  paint: paintHarbor,
  diffs: [
    { id: "stripes", x: 528, y: 228, r: 40, label: "Lighthouse bands changed color" },
    { id: "sail", x: 186, y: 348, r: 38, label: "The big sail changed color" },
    { id: "gull", x: 330, y: 82, r: 30, label: "A gull flew away" },
    { id: "window", x: 149, y: 258, r: 28, label: "A window lamp went out" },
    { id: "barrel", x: 122, y: 436, r: 34, label: "A crate became a barrel" },
    { id: "cat", x: 308, y: 432, r: 32, label: "The harbor cat wandered off" },
    { id: "flag", x: 380, y: 372, r: 34, label: "The dock flag changed" },
  ],
};

export const marketScene = {
  id: "market",
  name: "Lantern Night Market",
  sub: "Stalls, steam and string lights",
  seconds: 165,
  paint: paintNightMarket,
  diffs: [
    { id: "awning", x: 116, y: 212, r: 42, label: "A stall awning changed color" },
    { id: "lantern", x: 300, y: 130, r: 32, label: "The big red lantern is gone" },
    { id: "fruit", x: 462, y: 326, r: 40, label: "The fruit changed" },
    { id: "sign", x: 305, y: 258, r: 34, label: "The stall sign changed symbol" },
    { id: "bowls", x: 356, y: 330, r: 32, label: "More bowls are stacked" },
    { id: "hat", x: 206, y: 402, r: 34, label: "A shopper changed hats" },
    { id: "moon", x: 522, y: 68, r: 34, label: "The moon filled in" },
    { id: "stool", x: 526, y: 456, r: 34, label: "A barrel became a stool" },
  ],
};
