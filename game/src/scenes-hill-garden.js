// Scenes three and four: an observatory hill under the Milky Way and a
// sunlit greenhouse. `has(id)` switches each difference on for the right
// panel only; everything else is painted identically for both twins.

import {
  skyGradient, circle, ellipse, glow, crescentMoon, starField, hillBand,
  litWindow, pineTree, roundTree, lampPost, fenceRun, signBoard,
  sittingCat, flowerBed, flower, roundRect, seededRandom, barrel, crate,
} from "./paint-kit.js";

function comet(ctx, x, y) {
  const tail = ctx.createLinearGradient(x, y, x - 120, y + 52);
  tail.addColorStop(0, "rgba(190,230,255,0.85)");
  tail.addColorStop(1, "rgba(190,230,255,0)");
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(x, y - 7);
  ctx.lineTo(x - 124, y + 58);
  ctx.lineTo(x - 96, y + 66);
  ctx.lineTo(x + 4, y + 9);
  ctx.closePath();
  ctx.fill();
  glow(ctx, x, y, 34, "rgba(170,220,255,0.55)");
  circle(ctx, x, y, 8, "#eaf6ff");
}

function owl(ctx, x, y) {
  ellipse(ctx, x, y, 13, 17, "#7a5a44");
  ellipse(ctx, x, y + 5, 8, 11, "#d9c6a8");
  for (const s of [-1, 1]) {
    ctx.fillStyle = "#7a5a44";
    ctx.beginPath();
    ctx.moveTo(x + s * 11, y - 14);
    ctx.lineTo(x + s * 13, y - 24);
    ctx.lineTo(x + s * 4, y - 17);
    ctx.closePath();
    ctx.fill();
    circle(ctx, x + s * 5.5, y - 7, 5, "#f6ead2");
    circle(ctx, x + s * 5.5, y - 7, 2.4, "#22203a");
  }
  ctx.fillStyle = "#e8a33c";
  ctx.beginPath();
  ctx.moveTo(x - 3, y - 2);
  ctx.lineTo(x + 3, y - 2);
  ctx.lineTo(x, y + 3);
  ctx.closePath();
  ctx.fill();
}

function satelliteDish(ctx, x, y, flip) {
  ctx.fillStyle = "#4c4a68";
  ctx.fillRect(x - 4, y, 8, 34);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.fillStyle = "#cfd6e8";
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 13, -0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#9aa6c4";
  ctx.beginPath();
  ctx.ellipse(-3, 2, 27, 9.5, -0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#4c4a68";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(20, -20);
  ctx.stroke();
  circle(ctx, 21, -21, 4, "#e05252");
  ctx.restore();
}

function paintObservatory(ctx, t, has) {
  skyGradient(ctx, [[0, "#10122e"], [0.55, "#1e2450"], [1, "#2e3568"]]);
  starField(ctx, 123, 170, 330, t);
  // Milky Way: a soft diagonal river of starlight.
  ctx.save();
  ctx.translate(300, 130);
  ctx.rotate(-0.42);
  for (let i = 0; i < 26; i++) {
    const x = -340 + i * 27;
    const y = Math.sin(i * 1.3) * 16;
    glow(ctx, x, y, 44, "rgba(190,200,255,0.10)");
  }
  ctx.restore();
  crescentMoon(ctx, 66, 64, 21, "#f6ead2", "#141638");
  if (!has("comet")) comet(ctx, 478, 76);
  if (has("star")) {
    glow(ctx, 150, 96, 30, "rgba(255,230,160,0.6)");
    circle(ctx, 150, 96, 5, "#fff3cf");
    ctx.strokeStyle = "#ffe9a8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(150, 78); ctx.lineTo(150, 114);
    ctx.moveTo(132, 96); ctx.lineTo(168, 96);
    ctx.stroke();
  }
  hillBand(ctx, 356, 52, "#232a52", 55);
  hillBand(ctx, 404, 36, "#1b2145", 56);
  // Observatory base building.
  ctx.fillStyle = "#8d87a8";
  ctx.fillRect(96, 318, 244, 128);
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  for (let y = 338; y < 446; y += 22) ctx.fillRect(96, y, 244, 2.5);
  for (let x = 122; x < 340; x += 40) ctx.fillRect(x, 318, 2.5, 128);
  ctx.fillStyle = "#6e6890";
  ctx.fillRect(88, 306, 260, 14);
  // Dome with its observing slit.
  const domeGrad = ctx.createLinearGradient(120, 180, 320, 320);
  domeGrad.addColorStop(0, "#d7ddef");
  domeGrad.addColorStop(0.55, "#a8b2d4");
  domeGrad.addColorStop(1, "#7884ae");
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(218, 308, 104, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(70,80,120,0.55)";
  ctx.lineWidth = 2.4;
  for (const a of [0.35, 0.7, 1.05, 2.1, 2.45, 2.8]) {
    ctx.beginPath();
    ctx.moveTo(218 + Math.cos(a + Math.PI) * 104, 308 + Math.sin(a + Math.PI) * 104);
    ctx.quadraticCurveTo(218 + Math.cos(a + Math.PI) * 60, 308 + Math.sin(a + Math.PI) * 78, 218, 206);
    ctx.stroke();
  }
  ctx.fillStyle = "#141638";
  ctx.save();
  ctx.translate(218, 308);
  ctx.rotate(0.5);
  ctx.fillRect(-15, -108, 30, 108);
  ctx.restore();
  // Telescope poking through the slit; its aim is a difference.
  ctx.save();
  ctx.translate(252, 252);
  ctx.rotate(has("telescope") ? -1.02 : -0.62);
  const tube = ctx.createLinearGradient(0, -13, 0, 13);
  tube.addColorStop(0, "#f2b04e");
  tube.addColorStop(0.5, "#d98a34");
  tube.addColorStop(1, "#a86424");
  ctx.fillStyle = tube;
  roundRect(ctx, -16, -13, 128, 26, 9);
  ctx.fill();
  ctx.fillStyle = "#33304a";
  ctx.fillRect(96, -15, 16, 30);
  circle(ctx, 112, 0, 8, "#bfe3ff");
  ctx.fillStyle = "#8c5a24";
  ctx.fillRect(6, -19, 34, 7);
  ctx.restore();
  circle(ctx, 252, 252, 13, "#4c4a68");
  circle(ctx, 252, 252, 6, "#8d87a8");
  // Windows, door and the annex with its dish.
  litWindow(ctx, 122, 344, 20, 27, true, "#3c3a58");
  litWindow(ctx, 162, 344, 20, 27, !has("window"), "#3c3a58");
  litWindow(ctx, 290, 344, 20, 27, true, "#3c3a58");
  ctx.fillStyle = has("door") ? "#c94f42" : "#2e7a8c";
  roundRect(ctx, 228, 386, 34, 60, 12);
  ctx.fill();
  circle(ctx, 254, 418, 3, "#ffd76e");
  ctx.fillStyle = "#7d76a0";
  ctx.fillRect(396, 372, 128, 74);
  ctx.fillStyle = "#5d5784";
  ctx.beginPath();
  ctx.moveTo(388, 374);
  ctx.lineTo(460, 338);
  ctx.lineTo(532, 374);
  ctx.closePath();
  ctx.fill();
  litWindow(ctx, 416, 392, 18, 24, true, "#3c3a58");
  litWindow(ctx, 486, 392, 18, 24, false, "#3c3a58");
  satelliteDish(ctx, 460, 330, has("dish") ? -1 : 1);
  // Pines, the owl, fence, path and lanterns.
  pineTree(ctx, 52, 446, 1.25, "#24403e");
  pineTree(ctx, 560, 452, 1.45, "#1e3838");
  pineTree(ctx, 366, 440, 0.9, "#2a4a46");
  if (!has("owl")) {
    ctx.strokeStyle = "#4c3423";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(540, 356);
    ctx.quadraticCurveTo(522, 348, 508, 350);
    ctx.stroke();
    owl(ctx, 508, 330);
  }
  fenceRun(ctx, 8, 472, 210, "#4c4668", 30);
  fenceRun(ctx, 392, 472, 200, "#4c4668", 30);
  ctx.fillStyle = "#3a3f6e";
  ctx.beginPath();
  ctx.moveTo(232, 446);
  ctx.lineTo(262, 446);
  ctx.quadraticCurveTo(300, 476, 330, 500);
  ctx.lineTo(196, 500);
  ctx.quadraticCurveTo(214, 472, 232, 446);
  ctx.closePath();
  ctx.fill();
  lampPost(ctx, 206, 486, 0.72, t);
  if (has("lantern")) roundTree(ctx, 352, 488, 0.62, "#2a4a46");
  else lampPost(ctx, 352, 486, 0.72, t + 1);
  signBoard(ctx, 120, 442, 46, 32, "#3c3a68", "✦");
  const rnd = seededRandom(31);
  ctx.strokeStyle = "#33505a";
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = rnd() * 600;
    const y = 452 + rnd() * 44;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rnd() - 0.5) * 8, y - 9 - rnd() * 7);
    ctx.stroke();
  }
}

function pottedPlant(ctx, x, y, scale, leaf, pot) {
  ctx.fillStyle = pot || "#b5523c";
  ctx.beginPath();
  ctx.moveTo(x - 15 * scale, y - 24 * scale);
  ctx.lineTo(x + 15 * scale, y - 24 * scale);
  ctx.lineTo(x + 11 * scale, y);
  ctx.lineTo(x - 11 * scale, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(x - 16 * scale, y - 28 * scale, 32 * scale, 6 * scale);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    const lx = x + Math.cos(a) * 26 * scale;
    const ly = y - 28 * scale + Math.sin(a) * 30 * scale;
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.moveTo(x, y - 26 * scale);
    ctx.quadraticCurveTo(x + Math.cos(a) * 14 * scale, y - 40 * scale, lx, ly);
    ctx.stroke();
    ellipse(ctx, lx, ly, 10 * scale, 5.5 * scale, leaf);
  }
}

function hangingBasket(ctx, x, y, flowerColor, t) {
  const sway = Math.sin(t * 1.1 + x * 0.04) * 3;
  ctx.strokeStyle = "#6e5238";
  ctx.lineWidth = 2;
  for (const dx of [-20, 0, 20]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 58);
    ctx.lineTo(x + dx + sway, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#8a5f3d";
  ctx.beginPath();
  ctx.ellipse(x + sway, y + 4, 30, 13, 0, 0, Math.PI);
  ctx.fill();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    circle(ctx, x + sway + Math.cos(a) * 22, y - 4 + Math.sin(a) * 6, 9, "#4e8c4a");
  }
  const rnd = seededRandom(x);
  for (let i = 0; i < 8; i++) {
    circle(ctx, x + sway - 24 + rnd() * 48, y - 12 + rnd() * 10, 5.4, flowerColor);
    circle(ctx, x + sway - 24 + rnd() * 48, y - 12 + rnd() * 10, 2, "#fff3cf");
  }
  // Trailing vines.
  ctx.strokeStyle = "#4e8c4a";
  ctx.lineWidth = 2.4;
  for (const dx of [-22, 4, 24]) {
    ctx.beginPath();
    ctx.moveTo(x + sway + dx, y + 8);
    ctx.quadraticCurveTo(x + sway + dx + 6, y + 34, x + sway + dx - 3, y + 54);
    ctx.stroke();
    circle(ctx, x + sway + dx - 3, y + 56, 4.6, "#5da355");
  }
}

function butterfly(ctx, x, y, t, color) {
  const flap = 0.45 + 0.55 * Math.abs(Math.sin(t * 9));
  ctx.save();
  ctx.translate(x + Math.sin(t * 1.6) * 8, y + Math.cos(t * 2.2) * 6);
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.scale(s * flap, 1);
    ellipse(ctx, 11, -5, 12, 8, color);
    ellipse(ctx, 9, 6, 9, 6.5, color);
    circle(ctx, 13, -6, 2.6, "#fff3cf");
    ctx.restore();
  }
  ellipse(ctx, 0, 0, 3, 10, "#3c3a52");
  ctx.restore();
}

function wateringCan(ctx, x, y, color) {
  ctx.fillStyle = color;
  roundRect(ctx, x - 22, y - 34, 44, 34, 7);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 26);
  ctx.lineTo(x - 42, y - 44);
  ctx.stroke();
  ellipse(ctx, x - 46, y - 46, 9, 6, color);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x + 4, y - 36, 15, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(x - 16, y - 30, 7, 24);
}

function paintGreenhouse(ctx, t, has) {
  skyGradient(ctx, [[0, "#cfe8d8"], [0.5, "#e8f2d8"], [1, "#d8e8c4"]]);
  // Glass arches.
  for (let i = 0; i < 4; i++) {
    const inset = i * 52;
    ctx.strokeStyle = i === 0 ? "#5d7a62" : "rgba(93,122,98,0.55)";
    ctx.lineWidth = i === 0 ? 9 : 5;
    ctx.beginPath();
    ctx.moveTo(26 + inset, 500);
    ctx.lineTo(26 + inset, 210);
    ctx.quadraticCurveTo(300, -70 + inset * 0.7, 574 - inset, 210);
    ctx.lineTo(574 - inset, 500);
    ctx.stroke();
  }
  // One tinted pane.
  ctx.fillStyle = has("pane") ? "rgba(242,140,180,0.4)" : "rgba(190,225,245,0.35)";
  ctx.beginPath();
  ctx.moveTo(252, 128);
  ctx.quadraticCurveTo(300, 92, 348, 128);
  ctx.lineTo(348, 196);
  ctx.lineTo(252, 196);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(93,122,98,0.6)";
  ctx.lineWidth = 3.4;
  for (const x of [126, 226, 374, 474]) {
    ctx.beginPath();
    ctx.moveTo(x, 158);
    ctx.lineTo(x, 500);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(26, 300); ctx.lineTo(574, 300);
  ctx.stroke();
  // Sun rays slanting through the glass.
  ctx.fillStyle = "rgba(255,240,180,0.20)";
  for (const [x, w] of [[90, 70], [250, 46], [420, 84]]) {
    ctx.beginPath();
    ctx.moveTo(x, 40);
    ctx.lineTo(x + w, 40);
    ctx.lineTo(x + w + 130, 500);
    ctx.lineTo(x + 130, 500);
    ctx.closePath();
    ctx.fill();
  }
  // Back shelf of plants.
  ctx.fillStyle = "#8a6a4a";
  ctx.fillRect(52, 316, 496, 10);
  ctx.fillRect(66, 326, 10, 60);
  ctx.fillRect(524, 326, 10, 60);
  const shelfLeaves = ["#4e8c4a", "#6aa84e", "#3f7d5a", "#7ab84e", "#4e9e6a"];
  for (let i = 0; i < 8; i++) {
    pottedPlant(ctx, 92 + i * 60, 316, 0.82, shelfLeaves[i % shelfLeaves.length],
      ["#b5523c", "#2e7a8c", "#e0aa62", "#8c5a9e"][i % 4]);
  }
  // Tomato vine on the right.
  ctx.strokeStyle = "#4e7d3a";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(452, 430);
  ctx.quadraticCurveTo(438, 360, 458, 300);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    ellipse(ctx, 440 + (i % 2) * 30, 410 - i * 20, 15, 8, "#5da355");
  }
  for (const [tx, ty] of [[442, 388], [466, 362], [448, 334]]) {
    circle(ctx, tx, ty, 10, has("tomato") ? "#f08c3a" : "#e05252");
    circle(ctx, tx - 3, ty - 3, 3, "rgba(255,255,255,0.5)");
  }
  // Hanging baskets; one changes its flowers.
  hangingBasket(ctx, 140, 168, has("basket") ? "#8c6fc4" : "#e87a9e", t);
  hangingBasket(ctx, 300, 140, "#f2b04e", t + 1);
  hangingBasket(ctx, 460, 168, "#e05252", t + 2);
  if (!has("butterfly")) butterfly(ctx, 398, 228, t, "#8c6fc4");
  butterfly(ctx, 196, 252, t + 2, "#f2a03c");
  // Floor, path and flower beds.
  ctx.fillStyle = "#c9b18c";
  ctx.fillRect(0, 430, 600, 70);
  ctx.fillStyle = "#b89a72";
  ctx.beginPath();
  ctx.moveTo(262, 430); ctx.lineTo(338, 430); ctx.lineTo(372, 500); ctx.lineTo(228, 500);
  ctx.closePath();
  ctx.fill();
  flowerBed(ctx, 16, 478, 190, 61, ["#e87a9e", "#f2b04e", "#ffffff", "#e05252"]);
  flowerBed(ctx, 404, 478, 180, 62, ["#8c6fc4", "#f2a03c", "#e87a9e", "#ffffff"]);
  // The tall sunflower that grows taller still.
  const sunH = has("sunflower") ? 196 : 148;
  ctx.strokeStyle = "#4e7d3a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(76, 452);
  ctx.quadraticCurveTo(70, 452 - sunH / 2, 78, 452 - sunH);
  ctx.stroke();
  ellipse(ctx, 58, 452 - sunH * 0.45, 17, 8, "#5da355");
  ellipse(ctx, 96, 452 - sunH * 0.65, 17, 8, "#4e8c4a");
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ellipse(ctx, 78 + Math.cos(a) * 19, 452 - sunH + Math.sin(a) * 19, 11, 6, "#f2b04e");
  }
  circle(ctx, 78, 452 - sunH, 15, "#7a5230");
  circle(ctx, 78, 452 - sunH, 9, "#5d4030");
  // Bench with the sleeping cat.
  ctx.fillStyle = "#7a5a3d";
  ctx.fillRect(252, 414, 104, 9);
  ctx.fillRect(252, 392, 104, 8);
  ctx.fillRect(258, 423, 8, 26);
  ctx.fillRect(342, 423, 8, 26);
  ctx.fillRect(256, 392, 7, 24);
  ctx.fillRect(345, 392, 7, 24);
  if (!has("cat")) {
    ellipse(ctx, 304, 406, 30, 11, "#e8e2d4");
    circle(ctx, 330, 402, 11, "#e8e2d4");
    for (const s of [-1, 1]) {
      ctx.fillStyle = "#e8e2d4";
      ctx.beginPath();
      ctx.moveTo(330 + s * 8, 396);
      ctx.lineTo(330 + s * 10, 386);
      ctx.lineTo(330 + s * 2, 393);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = "#c9bfa8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(282, 404, 12, 0.4, 2.6);
    ctx.stroke();
    ctx.fillStyle = "#8a7a68";
    ctx.font = "bold 15px Georgia, serif";
    ctx.fillText("z", 348, 384 + Math.sin(t * 2) * 2);
    ctx.font = "bold 11px Georgia, serif";
    ctx.fillText("z", 358, 372 + Math.sin(t * 2 + 1) * 2);
  }
  // Tools corner: watering can, hose coil, crate and sign.
  wateringCan(ctx, 512, 452, has("can") ? "#c94f42" : "#2e8c8c");
  if (has("hose")) {
    ctx.strokeStyle = "#3f7d5a";
    ctx.lineWidth = 7;
    for (const r of [24, 16, 8]) {
      ctx.beginPath();
      ctx.ellipse(196, 462, r, r * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    pottedPlant(ctx, 196, 478, 0.9, "#6aa84e", "#2e7a8c");
  }
  crate(ctx, 128, 486, 34, "#b58a5c");
  barrel(ctx, 556, 486, 0.82, "#a97a4e");
  signBoard(ctx, 486, 268, 52, 38, "#5d7a62", has("sign") ? "☀" : "❀");
  flower(ctx, 238, 486, 1, "#e87a9e");
  flower(ctx, 386, 490, 0.9, "#8c6fc4");
}

export const observatoryScene = {
  id: "observatory",
  name: "Observatory Hill",
  sub: "A dome, a comet and an owl",
  seconds: 180,
  paint: paintObservatory,
  diffs: [
    { id: "telescope", x: 295, y: 205, r: 48, label: "The telescope aimed higher" },
    { id: "comet", x: 462, y: 88, r: 40, label: "The comet faded away" },
    { id: "owl", x: 508, y: 330, r: 28, label: "The owl flew off" },
    { id: "window", x: 172, y: 358, r: 30, label: "A window went dark" },
    { id: "dish", x: 460, y: 322, r: 34, label: "The dish turned around" },
    { id: "star", x: 150, y: 96, r: 32, label: "A new bright star appeared" },
    { id: "door", x: 245, y: 416, r: 34, label: "The door changed color" },
    { id: "lantern", x: 352, y: 438, r: 36, label: "A path lamp became a tree" },
  ],
};

export const greenhouseScene = {
  id: "greenhouse",
  name: "Greenhouse Morning",
  sub: "Baskets, butterflies and tomatoes",
  seconds: 195,
  paint: paintGreenhouse,
  diffs: [
    { id: "basket", x: 140, y: 158, r: 40, label: "A basket changed its flowers" },
    { id: "butterfly", x: 398, y: 228, r: 32, label: "A butterfly fluttered away" },
    { id: "can", x: 500, y: 432, r: 36, label: "The watering can changed color" },
    { id: "sunflower", x: 78, y: 282, r: 42, label: "The sunflower grew taller" },
    { id: "cat", x: 306, y: 404, r: 38, label: "The bench cat woke and left" },
    { id: "pane", x: 300, y: 146, r: 40, label: "A glass pane turned pink" },
    { id: "hose", x: 196, y: 458, r: 34, label: "A hose coil appeared" },
    { id: "sign", x: 512, y: 287, r: 34, label: "The garden sign changed" },
    { id: "tomato", x: 454, y: 362, r: 38, label: "The tomatoes ripened orange" },
  ],
};
