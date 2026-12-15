// Paint kit: the shared brushes every Lantern Twins scene is drawn with.
// Each helper paints one cozy illustrated object (a house, a lantern, a
// boat, a cat) onto a 600x500 scene canvas, so the six scene painters can
// compose rich pictures from small named pieces. All randomness comes from
// a seeded generator, so the twin panels are identical except for the
// differences a scene deliberately switches on.

export const SCENE_W = 600;
export const SCENE_H = 500;

export function seededRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function sunDisc(ctx, x, y, r, core, halo) {
  glow(ctx, x, y, r * 3.2, halo);
  circle(ctx, x, y, r, core);
  circle(ctx, x - r * 0.25, y - r * 0.25, r * 0.55, "rgba(255,255,255,0.35)");
}

export function crescentMoon(ctx, x, y, r, color, biteColor) {
  circle(ctx, x, y, r, color);
  circle(ctx, x + r * 0.45, y - r * 0.3, r * 0.82, biteColor);
}

export function starField(ctx, seed, count, maxY, t, color) {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * SCENE_W;
    const y = rnd() * maxY;
    const r = 0.8 + rnd() * 1.7;
    const tw = 0.55 + 0.45 * Math.sin(t * 2 + i * 1.7);
    ctx.globalAlpha = tw;
    circle(ctx, x, y, r, color || "#fff6d8");
    if (r > 2.1) {
      ctx.strokeStyle = color || "#fff6d8";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - r * 2.4, y); ctx.lineTo(x + r * 2.4, y);
      ctx.moveTo(x, y - r * 2.4); ctx.lineTo(x, y + r * 2.4);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

export function cloud(ctx, x, y, scale, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [30, 4, 20], [-30, 6, 18], [12, -10, 18], [-12, -8, 15]]) {
    ctx.beginPath();
    ctx.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillRect(x - 44 * scale, y - 2 * scale, 88 * scale, 14 * scale);
}

export function hillBand(ctx, baseY, amp, color, seed) {
  const rnd = seededRandom(seed);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, SCENE_H);
  ctx.lineTo(0, baseY);
  for (let x = 0; x <= SCENE_W; x += 60) {
    ctx.quadraticCurveTo(x + 30, baseY - amp * (0.4 + rnd()), x + 60, baseY - amp * rnd() * 0.5);
  }
  ctx.lineTo(SCENE_W, SCENE_H);
  ctx.closePath();
  ctx.fill();
}

export function gull(ctx, x, y, scale, color, flap) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * scale;
  ctx.lineCap = "round";
  const lift = Math.sin(flap) * 5 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 14 * scale, y + lift);
  ctx.quadraticCurveTo(x - 5 * scale, y - 6 * scale, x, y);
  ctx.quadraticCurveTo(x + 5 * scale, y - 6 * scale, x + 14 * scale, y + lift);
  ctx.stroke();
}

export function litWindow(ctx, x, y, w, h, lit, frame) {
  ctx.fillStyle = frame || "#4a3428";
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = lit ? "#ffd76e" : "#2c3550";
  ctx.fillRect(x, y, w, h);
  if (lit) glow(ctx, x + w / 2, y + h / 2, w * 1.5, "rgba(255,190,80,0.20)");
  ctx.strokeStyle = frame || "#4a3428";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

export function house(ctx, x, y, w, h, wall, roof, seed, opts) {
  const o = opts || {};
  const rnd = seededRandom(seed);
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  ctx.fillRect(x + w - 8, y, 8, h);
  // Roof with a soft overhang and ridge.
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 4);
  ctx.lineTo(x + w / 2, y - h * 0.42);
  ctx.lineTo(x + w + 8, y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 4); ctx.lineTo(x + w + 8, y + 4);
  ctx.stroke();
  if (o.snowRoof) {
    ctx.fillStyle = "#f4f8ff";
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 2);
    ctx.lineTo(x + w / 2, y - h * 0.42);
    ctx.lineTo(x + w + 8, y + 2);
    ctx.lineTo(x + w - 6, y - 4);
    ctx.lineTo(x + w / 2, y - h * 0.42 + 8);
    ctx.lineTo(x + 6, y - 4);
    ctx.closePath();
    ctx.fill();
  }
  // Door.
  const doorW = Math.min(24, w * 0.26);
  ctx.fillStyle = o.door || "#6b4226";
  roundRect(ctx, x + w / 2 - doorW / 2, y + h - doorW * 1.9, doorW, doorW * 1.9, 6);
  ctx.fill();
  circle(ctx, x + w / 2 + doorW * 0.3, y + h - doorW * 0.95, 2.2, "#ffd76e");
  // Windows in a tidy grid; the seed decides which are lit.
  const cols = Math.max(1, Math.floor(w / 42));
  const rows = Math.max(1, Math.floor(h / 52));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + 12 + c * ((w - 24) / Math.max(1, cols - 0.4));
      const wy = y + 14 + r * 46;
      if (wy + 26 > y + h - doorW * 1.9 && Math.abs(wx + 9 - (x + w / 2)) < doorW) continue;
      const lit = o.darkWindows ? false : rnd() > 0.38;
      litWindow(ctx, wx, wy, 17, 23, lit, o.frame);
    }
  }
  if (o.chimney) {
    ctx.fillStyle = "#8a5a48";
    ctx.fillRect(x + w * 0.72, y - h * 0.42 - 12, 14, 30);
    ctx.fillStyle = "#6e4434";
    ctx.fillRect(x + w * 0.72 - 2, y - h * 0.42 - 16, 18, 6);
  }
}

export function smokePuffs(ctx, x, y, t, color) {
  for (let i = 0; i < 4; i++) {
    const p = ((t * 0.14 + i * 0.25) % 1);
    ctx.globalAlpha = 0.5 * (1 - p);
    circle(ctx, x + Math.sin(p * 6 + i) * 7 + p * 16, y - p * 62, 6 + p * 13, color || "#e8ecf4");
  }
  ctx.globalAlpha = 1;
}

export function roundTree(ctx, x, y, scale, leaf, trunk) {
  ctx.fillStyle = trunk || "#5d4030";
  ctx.fillRect(x - 4 * scale, y - 42 * scale, 8 * scale, 42 * scale);
  for (const [dx, dy, r] of [[0, -72, 34], [-26, -52, 24], [26, -52, 24], [0, -46, 26]]) {
    circle(ctx, x + dx * scale, y + dy * scale, r * scale, leaf);
  }
  circle(ctx, x - 12 * scale, y - 82 * scale, 13 * scale, "rgba(255,255,255,0.14)");
}

export function pineTree(ctx, x, y, scale, leaf, snow) {
  ctx.fillStyle = "#4c3423";
  ctx.fillRect(x - 3.5 * scale, y - 16 * scale, 7 * scale, 16 * scale);
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 10) * scale;
    const ty = y - (14 + i * 30) * scale;
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, ty);
    ctx.lineTo(x, ty - 40 * scale);
    ctx.lineTo(x + w / 2, ty);
    ctx.closePath();
    ctx.fill();
    if (snow) {
      ctx.fillStyle = "rgba(244,248,255,0.9)";
      ctx.beginPath();
      ctx.moveTo(x - w * 0.28, ty - 18 * scale);
      ctx.lineTo(x, ty - 40 * scale);
      ctx.lineTo(x + w * 0.28, ty - 18 * scale);
      ctx.lineTo(x + w * 0.12, ty - 15 * scale);
      ctx.lineTo(x, ty - 30 * scale);
      ctx.lineTo(x - w * 0.12, ty - 15 * scale);
      ctx.closePath();
      ctx.fill();
    }
  }
}

export function paperLantern(ctx, x, y, r, color, t) {
  glow(ctx, x, y, r * 2.6, "rgba(255,180,80,0.28)");
  const flicker = 0.92 + 0.08 * Math.sin(t * 7 + x);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, flicker);
  ellipse(ctx, 0, 0, r, r * 0.86, color);
  ctx.strokeStyle = "rgba(90,40,20,0.45)";
  ctx.lineWidth = 1.2;
  for (const f of [-0.6, -0.3, 0, 0.3, 0.6]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.abs(r * Math.cos(f * 1.4)) + 1, r * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#5d3423";
  ctx.fillRect(-r * 0.34, -r * 0.98, r * 0.68, 4);
  ctx.fillRect(-r * 0.34, r * 0.86, r * 0.68, 4);
  ctx.restore();
  ctx.strokeStyle = "#e8b64c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.95);
  ctx.lineTo(x, y + r * 1.45);
  ctx.stroke();
}

export function stringLights(ctx, x1, y1, x2, y2, sag, count, palette, t) {
  ctx.strokeStyle = "rgba(30,24,40,0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  for (let i = 1; i < count; i++) {
    const u = i / count;
    const x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
    const y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * (Math.max(y1, y2) + sag) + u * u * y2;
    const color = palette[i % palette.length];
    glow(ctx, x, y + 8, 17, "rgba(255,200,110,0.30)");
    ctx.strokeStyle = "rgba(30,24,40,0.9)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 5); ctx.stroke();
    const tw = 0.85 + 0.15 * Math.sin(t * 3 + i * 2.1);
    circle(ctx, x, y + 10, 5.2 * tw, color);
    circle(ctx, x - 1.6, y + 8, 1.7, "rgba(255,255,255,0.75)");
  }
}

export function bunting(ctx, x1, y1, x2, y2, sag, palette) {
  ctx.strokeStyle = "rgba(60,44,30,0.85)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  const count = 9;
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
    const y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * (Math.max(y1, y2) + sag) + u * u * y2;
    ctx.fillStyle = palette[i % palette.length];
    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x + 9, y);
    ctx.lineTo(x, y + 20);
    ctx.closePath();
    ctx.fill();
  }
}

export function lampPost(ctx, x, y, scale, t) {
  ctx.fillStyle = "#33304a";
  ctx.fillRect(x - 3 * scale, y - 86 * scale, 6 * scale, 86 * scale);
  ctx.fillRect(x - 10 * scale, y - 6 * scale, 20 * scale, 6 * scale);
  glow(ctx, x, y - 96 * scale, 44 * scale, "rgba(255,205,110,0.35)");
  circle(ctx, x, y - 96 * scale, 11 * scale, "#ffd76e");
  circle(ctx, x - 3 * scale, y - 100 * scale, 4 * scale, "#fff3cf");
  ctx.fillStyle = "#33304a";
  ctx.beginPath();
  ctx.moveTo(x - 14 * scale, y - 104 * scale);
  ctx.lineTo(x, y - 118 * scale);
  ctx.lineTo(x + 14 * scale, y - 104 * scale);
  ctx.closePath();
  ctx.fill();
}

export function crate(ctx, x, y, size, wood) {
  ctx.fillStyle = wood || "#a97a4e";
  ctx.fillRect(x, y - size, size, size);
  ctx.strokeStyle = "rgba(80,50,26,0.75)";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(x + 1, y - size + 1, size - 2, size - 2);
  ctx.beginPath();
  ctx.moveTo(x, y - size); ctx.lineTo(x + size, y);
  ctx.moveTo(x + size, y - size); ctx.lineTo(x, y);
  ctx.stroke();
}

export function barrel(ctx, x, y, scale, wood, band) {
  ctx.fillStyle = wood || "#8a5f3d";
  ctx.beginPath();
  ctx.moveTo(x - 13 * scale, y);
  ctx.quadraticCurveTo(x - 18 * scale, y - 22 * scale, x - 12 * scale, y - 42 * scale);
  ctx.lineTo(x + 12 * scale, y - 42 * scale);
  ctx.quadraticCurveTo(x + 18 * scale, y - 22 * scale, x + 13 * scale, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = band || "#4c3a2a";
  ctx.lineWidth = 3.4 * scale;
  for (const fy of [0.18, 0.52, 0.86]) {
    ctx.beginPath();
    ctx.moveTo(x - 15 * scale, y - 42 * scale * fy);
    ctx.quadraticCurveTo(x, y - 42 * scale * fy + 3 * scale, x + 15 * scale, y - 42 * scale * fy);
    ctx.stroke();
  }
  ellipse(ctx, x, y - 42 * scale, 12 * scale, 3.6 * scale, "#c09a68");
}

export function person(ctx, x, y, scale, coat, hat, skin) {
  // Legs and boots.
  ctx.fillStyle = "#3c3a52";
  ctx.fillRect(x - 7 * scale, y - 26 * scale, 5.5 * scale, 26 * scale);
  ctx.fillRect(x + 2 * scale, y - 26 * scale, 5.5 * scale, 26 * scale);
  // Coat with a belt.
  ctx.fillStyle = coat;
  roundRect(ctx, x - 11 * scale, y - 62 * scale, 22 * scale, 40 * scale, 7 * scale);
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(x - 11 * scale, y - 36 * scale, 22 * scale, 5 * scale);
  // Arms.
  ctx.strokeStyle = coat;
  ctx.lineWidth = 6.5 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 10 * scale, y - 56 * scale); ctx.lineTo(x - 16 * scale, y - 34 * scale);
  ctx.moveTo(x + 10 * scale, y - 56 * scale); ctx.lineTo(x + 16 * scale, y - 34 * scale);
  ctx.stroke();
  // Head and hat.
  circle(ctx, x, y - 72 * scale, 9.5 * scale, skin || "#f0c297");
  ctx.fillStyle = hat;
  ctx.beginPath();
  ctx.arc(x, y - 74 * scale, 10 * scale, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 13 * scale, y - 75 * scale, 26 * scale, 3.4 * scale);
}

export function sittingCat(ctx, x, y, scale, fur, collar) {
  ctx.fillStyle = fur;
  ellipse(ctx, x, y - 12 * scale, 13 * scale, 14 * scale, fur);
  circle(ctx, x + 2 * scale, y - 32 * scale, 10 * scale, fur);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + 2 * scale + s * 8 * scale, y - 38 * scale);
    ctx.lineTo(x + 2 * scale + s * 10 * scale, y - 48 * scale);
    ctx.lineTo(x + 2 * scale + s * 2 * scale, y - 41 * scale);
    ctx.closePath();
    ctx.fill();
  }
  // Tail curling round the front.
  ctx.strokeStyle = fur;
  ctx.lineWidth = 5 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 11 * scale, y - 4 * scale);
  ctx.quadraticCurveTo(x - 22 * scale, y - 2 * scale, x - 16 * scale, y - 16 * scale);
  ctx.stroke();
  // Eyes and collar.
  circle(ctx, x - 1 * scale, y - 33 * scale, 1.6 * scale, "#22203a");
  circle(ctx, x + 6 * scale, y - 33 * scale, 1.6 * scale, "#22203a");
  ctx.strokeStyle = collar || "#e05252";
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.arc(x + 2 * scale, y - 24 * scale, 8 * scale, 0.25, Math.PI - 0.25);
  ctx.stroke();
}

export function flower(ctx, x, y, scale, petal, center) {
  ctx.strokeStyle = "#3f7d44";
  ctx.lineWidth = 2.4 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 3 * scale, y - 12 * scale, x, y - 22 * scale);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * 6 * scale, y - 26 * scale + Math.sin(a) * 6 * scale, 5 * scale, petal);
  }
  circle(ctx, x, y - 26 * scale, 3.6 * scale, center || "#ffd76e");
}

export function flowerBed(ctx, x, y, w, seed, palette) {
  const rnd = seededRandom(seed);
  ellipse(ctx, x + w / 2, y, w / 2, 13, "#4a6b3a");
  for (let i = 0; i < Math.floor(w / 15); i++) {
    flower(ctx, x + 8 + rnd() * (w - 16), y + 4 - rnd() * 6, 0.75 + rnd() * 0.4,
      palette[Math.floor(rnd() * palette.length)]);
  }
}

export function fenceRun(ctx, x, y, w, color, postH) {
  ctx.fillStyle = color;
  const h = postH || 34;
  ctx.fillRect(x, y - h * 0.72, w, 5);
  ctx.fillRect(x, y - h * 0.34, w, 5);
  for (let px = x; px <= x + w; px += 24) {
    ctx.fillRect(px, y - h, 6, h);
    ctx.beginPath();
    ctx.moveTo(px - 1, y - h);
    ctx.lineTo(px + 3, y - h - 7);
    ctx.lineTo(px + 7, y - h);
    ctx.closePath();
    ctx.fill();
  }
}

export function signBoard(ctx, x, y, w, h, board, symbol, ink) {
  ctx.fillStyle = "#5d4030";
  ctx.fillRect(x + w / 2 - 3, y + h, 6, 26);
  ctx.fillStyle = board;
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.3)";
  ctx.lineWidth = 2;
  roundRect(ctx, x + 3, y + 3, w - 6, h - 6, 4);
  ctx.stroke();
  ctx.fillStyle = ink || "#fff3cf";
  ctx.font = "bold " + Math.round(h * 0.58) + "px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(symbol, x + w / 2, y + h / 2 + 1);
  ctx.textBaseline = "alphabetic";
}

export function flagOnPole(ctx, x, y, h, color, t, shape) {
  ctx.strokeStyle = "#4c4438";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h);
  ctx.stroke();
  circle(ctx, x, y - h - 3, 3.4, "#e8b64c");
  const wave = Math.sin(t * 4 + x * 0.05) * 3;
  ctx.fillStyle = color;
  ctx.beginPath();
  if (shape === "pennant") {
    ctx.moveTo(x, y - h);
    ctx.quadraticCurveTo(x + 20, y - h + 4 + wave, x + 38, y - h + 9 + wave);
    ctx.quadraticCurveTo(x + 20, y - h + 13 + wave, x, y - h + 17);
  } else {
    ctx.moveTo(x, y - h);
    ctx.quadraticCurveTo(x + 18, y - h - 3 + wave, x + 36, y - h + 2 + wave);
    ctx.lineTo(x + 36, y - h + 22 + wave);
    ctx.quadraticCurveTo(x + 18, y - h + 17 + wave, x, y - h + 22);
  }
  ctx.closePath();
  ctx.fill();
}

export function boat(ctx, x, y, scale, hull, sail, t) {
  const bob = Math.sin(t * 1.4 + x * 0.03) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  // Mast and sails.
  ctx.strokeStyle = "#5d4030";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -104); ctx.stroke();
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(4, -100);
  ctx.quadraticCurveTo(38, -62, 34, -16);
  ctx.lineTo(4, -16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.beginPath();
  ctx.moveTo(-4, -92);
  ctx.quadraticCurveTo(-30, -58, -27, -16);
  ctx.lineTo(-4, -16);
  ctx.closePath();
  ctx.fill();
  // Hull.
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-52, -10);
  ctx.lineTo(52, -10);
  ctx.quadraticCurveTo(40, 16, 18, 20);
  ctx.lineTo(-26, 20);
  ctx.quadraticCurveTo(-46, 12, -52, -10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.fillRect(-52, -13, 104, 5);
  circle(ctx, -24, 2, 4.5, "#ffd76e");
  circle(ctx, 0, 4, 4.5, "#ffd76e");
  circle(ctx, 24, 2, 4.5, "#ffd76e");
  ctx.restore();
  // Wake.
  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.lineWidth = 2;
  for (const [dx, w] of [[-46, 30], [20, 38]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * scale, y + 24 * scale + bob);
    ctx.quadraticCurveTo(x + (dx + w / 2) * scale, y + 28 * scale + bob, x + (dx + w) * scale, y + 24 * scale + bob);
    ctx.stroke();
  }
}

export function waterSparkle(ctx, seed, yTop, yBottom, t, color) {
  const rnd = seededRandom(seed);
  ctx.strokeStyle = color || "rgba(255,255,255,0.35)";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  for (let i = 0; i < 42; i++) {
    const x = rnd() * SCENE_W;
    const y = yTop + rnd() * (yBottom - yTop);
    const w = 12 + rnd() * 30;
    const drift = Math.sin(t * 1.2 + i * 2.3) * 4;
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 2 + i);
    ctx.beginPath();
    ctx.moveTo(x + drift, y);
    ctx.lineTo(x + drift + w, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
