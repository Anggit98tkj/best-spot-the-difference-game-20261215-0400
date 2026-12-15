// Lantern Twins: a spot-the-difference game of six illustrated twin scenes.
// Two near-identical pictures sit side by side; click (or crosshair + Enter)
// every difference before the lantern timer burns down. This module owns the
// screens, the hunt state, scoring, markers, particles and input, and asks
// the scene painters to draw each panel.

import { SCENE_W, SCENE_H, roundRect, circle, glow } from "./paint-kit.js";
import { harborScene, marketScene } from "./scenes-harbor-market.js";
import { observatoryScene, greenhouseScene } from "./scenes-hill-garden.js";
import { snowScene, desertScene } from "./scenes-snow-desert.js";
import {
  playFind, playMiss, playHint, playClick, playTick, playWin, playLose,
  setMuted, isMuted,
} from "./audio.js";

const SCENES = [harborScene, marketScene, observatoryScene, greenhouseScene, snowScene, desertScene];
const VIEW_W = 1280;
const VIEW_H = 720;
const PANEL_Y = 92;
const PANEL_X = [24, 656];
const DIFFICULTIES = [
  { id: "relaxed", name: "Relaxed", timeMul: 1.5, hints: 5, penalty: 3, scoreMul: 1 },
  { id: "classic", name: "Classic", timeMul: 1, hints: 3, penalty: 5, scoreMul: 1.5 },
  { id: "sharp", name: "Sharp Eyes", timeMul: 0.72, hints: 2, penalty: 8, scoreMul: 2 },
];

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");

const panelCanvases = [document.createElement("canvas"), document.createElement("canvas")];
for (const c of panelCanvases) { c.width = SCENE_W; c.height = SCENE_H; }
const previewCache = new Map();

const game = {
  screen: "menu", // menu | play | paused | help | win | lose
  helpFrom: "menu",
  difficulty: 1,
  sceneIndex: 0,
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 0,
  timeTotal: 1,
  message: "",
  messageUntil: 0,
  hintDiff: null,
  hintUntil: 0,
  missMarks: [],
  particles: [],
  floaters: [],
  crosshair: { x: 300, y: 250, active: false },
  mouse: { x: -99, y: -99, panel: -1 },
  shakeUntil: 0,
  lastTickSecond: -1,
  stars: 0,
  timeBonus: 0,
  frozen: false,
  frozenTime: 2.4,
  progress: loadProgress(),
  buttons: [],
};

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem("lantern-twins-progress") || "{}");
  } catch {
    return {};
  }
}

function saveProgress() {
  try {
    localStorage.setItem("lantern-twins-progress", JSON.stringify(game.progress));
  } catch { /* private mode: progress simply does not persist */ }
}

function scene() { return SCENES[game.sceneIndex]; }
function difficulty() { return DIFFICULTIES[game.difficulty]; }
function remaining() { return scene().diffs.length - game.found.size; }
function nowSeconds() { return game.frozen ? game.frozenTime : performance.now() / 1000; }

function announce(text) {
  statusEl.textContent = text;
  game.message = text;
  game.messageUntil = nowSeconds() + 3.2;
}

function startScene(index) {
  game.sceneIndex = index;
  game.found = new Set();
  game.foundAt = new Map();
  game.score = 0;
  game.combo = 0;
  game.bestCombo = 0;
  game.mistakes = 0;
  game.hintsLeft = difficulty().hints;
  game.hintsUsed = 0;
  game.timeTotal = Math.round(scene().seconds * difficulty().timeMul);
  game.timeLeft = game.timeTotal;
  game.hintDiff = null;
  game.missMarks = [];
  game.particles = [];
  game.floaters = [];
  game.lastTickSecond = -1;
  game.screen = "play";
  announce(scene().name + ": find " + scene().diffs.length + " differences.");
}

function burst(panel, x, y, color) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 40 + Math.random() * 110;
    game.particles.push({
      panel, x, y,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 30,
      born: nowSeconds(), life: 0.75 + Math.random() * 0.4,
      color: i % 3 ? color : "#fff3cf",
      r: 2 + Math.random() * 3,
    });
  }
}

function markAt(panel, x, y) {
  if (game.screen !== "play") return;
  const diffs = scene().diffs;
  let best = null;
  let bestDist = Infinity;
  for (const d of diffs) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < bestDist) { bestDist = dist; best = d; }
  }
  if (best && bestDist <= best.r + 12) {
    if (game.found.has(best.id)) {
      announce("Already found: " + best.label + ".");
      return;
    }
    game.found.add(best.id);
    game.foundAt.set(best.id, nowSeconds());
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    // Combo fever: from the fourth find in a row, each find pays a bonus.
    const fever = game.combo >= 4 ? 50 : 0;
    const gained = Math.round((100 + (game.combo - 1) * 25) * difficulty().scoreMul) + fever;
    game.score += gained;
    if (game.hintDiff === best.id) game.hintDiff = null;
    burst(0, best.x, best.y, "#ffd76e");
    burst(1, best.x, best.y, "#7fd4c1");
    game.floaters.push({ panel, x: best.x, y: best.y - best.r, text: "+" + gained, born: nowSeconds() });
    playFind(game.combo);
    if (remaining() === 0) winScene();
    else announce("Found! " + best.label + ". " + remaining() + " to go.");
    return;
  }
  game.mistakes += 1;
  game.combo = 0;
  game.timeLeft = Math.max(0, game.timeLeft - difficulty().penalty);
  game.missMarks.push({ panel, x, y, born: nowSeconds() });
  game.shakeUntil = nowSeconds() + 0.32;
  playMiss();
  announce("Not a difference. Minus " + difficulty().penalty + " seconds.");
  if (game.timeLeft <= 0) loseScene();
}

function useHint() {
  if (game.screen !== "play") return;
  if (game.hintsLeft <= 0) {
    announce("No hints left. Trust your eyes.");
    return;
  }
  const open = scene().diffs.filter((d) => !game.found.has(d.id));
  if (!open.length) return;
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.combo = 0;
  game.score = Math.max(0, game.score - 50);
  game.hintDiff = open[Math.floor(Math.random() * open.length)].id;
  game.hintUntil = nowSeconds() + 2.6;
  playHint();
  announce("A lantern glows near one difference. Minus 50 points.");
}

function winScene() {
  game.timeBonus = Math.round(game.timeLeft) * 10;
  game.score += game.timeBonus;
  const clean = game.mistakes === 0 && game.hintsUsed === 0;
  game.stars = clean && game.timeLeft > game.timeTotal * 0.35 ? 3
    : game.mistakes <= 3 ? 2 : 1;
  const prev = game.progress[scene().id] || { stars: 0, best: 0 };
  game.progress[scene().id] = {
    stars: Math.max(prev.stars, game.stars),
    best: Math.max(prev.best, game.score),
  };
  saveProgress();
  game.screen = "win";
  playWin();
  announce("Scene complete. " + game.stars + " stars, score " + game.score + ".");
}

function loseScene() {
  game.screen = "lose";
  playLose();
  announce("The lanterns burned down with " + remaining() + " differences left.");
}

// ---------- drawing helpers ----------

function text(str, x, y, size, color, align, weight, font) {
  ctx.fillStyle = color;
  ctx.font = (weight || "bold") + " " + size + "px " + (font || "Verdana, Geneva, sans-serif");
  ctx.textAlign = align || "left";
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
  ctx.textBaseline = "alphabetic";
}

function pill(x, y, w, h, fill, stroke) {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function button(id, x, y, w, h, label, opts) {
  const o = opts || {};
  const hover = game.mouse.x >= x && game.mouse.x <= x + w && game.mouse.y >= y && game.mouse.y <= y + h;
  pill(x, y, w, h, o.fill || (hover ? "#4a3f7d" : "#352c5e"), o.stroke || "#8d7fc4");
  text(label, x + w / 2, y + h / 2 + 1, o.size || 17, o.color || "#f6ead2", "center");
  game.buttons.push({ id, x, y, w, h });
}

function drawBackdrop(t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, "#1d1838");
  g.addColorStop(0.6, "#2a2150");
  g.addColorStop(1, "#1a1430");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // A garland of tiny lanterns along the top edge.
  for (let i = 0; i < 24; i++) {
    const x = 28 + i * 53;
    const y = 12 + Math.sin(i * 1.4) * 3;
    const colors = ["#ffd76e", "#e87a5d", "#7fd4c1", "#f2a7c3"];
    glow(ctx, x, y, 15, "rgba(255,200,110,0.20)");
    circle(ctx, x, y, 4.4 + Math.sin(t * 2 + i) * 0.5, colors[i % 4]);
  }
}

function renderPanel(panel, t) {
  const c = panelCanvases[panel];
  const pctx = c.getContext("2d");
  const diffIds = new Set(scene().diffs.map((d) => d.id));
  const has = panel === 1 ? (id) => diffIds.has(id) : () => false;
  scene().paint(pctx, t, has);
  return c;
}

function drawMarker(x, y, r, color, t, pop) {
  const scale = pop < 1 ? 1 + Math.sin(pop * Math.PI) * 0.35 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4.4;
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, r + 3.4, 0, Math.PI * 2);
  ctx.stroke();
  // Check tick at the top of the ring.
  ctx.fillStyle = color;
  circle(ctx, 0, -r, 10, color);
  ctx.strokeStyle = "#2a2150";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-4.4, -r);
  ctx.lineTo(-1.2, -r + 3.6);
  ctx.lineTo(4.8, -r - 3.8);
  ctx.stroke();
  ctx.restore();
}

function drawPanels(t) {
  const shake = nowSeconds() < game.shakeUntil
    ? Math.sin(nowSeconds() * 90) * 4 : 0;
  for (let panel = 0; panel < 2; panel++) {
    const px = PANEL_X[panel] + shake;
    // Frame and picture.
    ctx.save();
    roundRect(ctx, px - 5, PANEL_Y - 5, SCENE_W + 10, SCENE_H + 10, 18);
    ctx.fillStyle = "#f2e2c4";
    ctx.fill();
    ctx.strokeStyle = "#c9a86a";
    ctx.lineWidth = 3;
    ctx.stroke();
    roundRect(ctx, px, PANEL_Y, SCENE_W, SCENE_H, 13);
    ctx.clip();
    ctx.drawImage(renderPanel(panel, t), px, PANEL_Y);
    // Found markers on both twins.
    for (const d of scene().diffs) {
      if (!game.found.has(d.id)) continue;
      const pop = Math.min(1, (nowSeconds() - (game.foundAt.get(d.id) || 0)) / 0.45);
      drawMarker(px + d.x, PANEL_Y + d.y, d.r, panel === 0 ? "#ffb03a" : "#2ee6c8", t, pop);
    }
    // On a loss, reveal what was missed with pulsing violet rings.
    if (game.screen === "lose") {
      for (const d of scene().diffs) {
        if (game.found.has(d.id)) continue;
        const pulse = d.r + Math.sin(t * 4) * 4;
        ctx.strokeStyle = "#c49aff";
        ctx.lineWidth = 4;
        ctx.setLineDash([9, 7]);
        ctx.beginPath();
        ctx.arc(px + d.x, PANEL_Y + d.y, pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    // Hint glow.
    if (game.hintDiff && nowSeconds() < game.hintUntil) {
      const d = scene().diffs.find((q) => q.id === game.hintDiff);
      if (d) {
        const pulse = 1 + Math.sin(t * 6) * 0.16;
        glow(ctx, px + d.x, PANEL_Y + d.y, 74 * pulse, "rgba(255,215,110,0.5)");
        ctx.strokeStyle = "#ffd76e";
        ctx.lineWidth = 3.4;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.arc(px + d.x, PANEL_Y + d.y, 46 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    // Miss crosses.
    for (const m of game.missMarks) {
      if (m.panel !== panel) continue;
      const age = nowSeconds() - m.born;
      if (age > 0.9) continue;
      ctx.globalAlpha = 1 - age / 0.9;
      ctx.strokeStyle = "#ff5d5d";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      const s = 13;
      ctx.beginPath();
      ctx.moveTo(px + m.x - s, PANEL_Y + m.y - s);
      ctx.lineTo(px + m.x + s, PANEL_Y + m.y + s);
      ctx.moveTo(px + m.x + s, PANEL_Y + m.y - s);
      ctx.lineTo(px + m.x - s, PANEL_Y + m.y + s);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // Keyboard crosshair, mirrored on both twins.
    if (game.crosshair.active && game.screen === "play") {
      const cx = px + game.crosshair.x;
      const cy = PANEL_Y + game.crosshair.y;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.4;
      ctx.shadowColor = "rgba(0,0,0,0.7)";
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 17, 0, Math.PI * 2);
      ctx.moveTo(cx - 26, cy); ctx.lineTo(cx - 8, cy);
      ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 26, cy);
      ctx.moveTo(cx, cy - 26); ctx.lineTo(cx, cy - 8);
      ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 26);
      ctx.stroke();
      ctx.shadowBlur = 0;
      circle(ctx, cx, cy, 2.6, "#ffd76e");
    }
    ctx.restore();
    // Panel caption tab.
    pill(px + 14, PANEL_Y + 12, 118, 30, "rgba(26,20,48,0.82)", "rgba(246,234,210,0.5)");
    text(panel === 0 ? "ORIGINAL" : "THE TWIN", px + 73, PANEL_Y + 28, 14, "#f6ead2", "center");
  }
  drawParticlesAndFloaters();
}

function drawParticlesAndFloaters() {
  const t = nowSeconds();
  game.particles = game.particles.filter((p) => t - p.born < p.life);
  for (const p of game.particles) {
    const age = t - p.born;
    const x = PANEL_X[p.panel] + p.x + p.vx * age;
    const y = PANEL_Y + p.y + p.vy * age + 130 * age * age;
    ctx.globalAlpha = Math.max(0, 1 - age / p.life);
    circle(ctx, x, y, p.r, p.color);
  }
  ctx.globalAlpha = 1;
  game.floaters = game.floaters.filter((f) => t - f.born < 1.15);
  for (const f of game.floaters) {
    const age = t - f.born;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.15);
    const fx = PANEL_X[f.panel] + f.x;
    const fy = PANEL_Y + f.y - age * 44;
    ctx.font = "bold 27px Verdana, Geneva, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(26,20,48,0.85)";
    ctx.strokeText(f.text, fx, fy);
    ctx.fillStyle = "#ffd76e";
    ctx.fillText(f.text, fx, fy);
    ctx.textBaseline = "alphabetic";
  }
  ctx.globalAlpha = 1;
}

// Magnifying loupe: while the mouse hovers a picture, a brass-rimmed lens
// follows it showing that spot of the scene at double size, so small
// differences can be studied without squinting.
function drawLoupe() {
  if (game.screen !== "play" || game.mouse.panel < 0) return;
  const panel = game.mouse.panel;
  const sx = game.mouse.x - PANEL_X[panel];
  const sy = game.mouse.y - PANEL_Y;
  const R = 82;
  const zoom = 2;
  const src = (R * 2) / zoom;
  const cx = Math.min(VIEW_W - R - 8, Math.max(R + 8, game.mouse.x));
  const cy = Math.min(VIEW_H - R - 8, Math.max(R + 8, game.mouse.y));
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 16;
  circle(ctx, cx, cy, R + 5, "#c9a86a");
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(panelCanvases[panel],
    sx - src / 2, sy - src / 2, src, src,
    cx - R, cy - R, R * 2, R * 2);
  // Glass sheen.
  ctx.fillStyle = "rgba(255,255,255,0.13)";
  ctx.beginPath();
  ctx.ellipse(cx - R * 0.36, cy - R * 0.44, R * 0.5, R * 0.24, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#8a6a34";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, R + 5, 0, Math.PI * 2);
  ctx.stroke();
  // Handle.
  ctx.strokeStyle = "#6e4a30";
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx + R * 0.72, cy + R * 0.72);
  ctx.lineTo(cx + R * 1.12, cy + R * 1.12);
  ctx.stroke();
  circle(ctx, cx, cy, 2.6, "#ffd76e");
}

function drawCenterMedallion(t) {
  const cx = VIEW_W / 2;
  const cy = PANEL_Y + SCENE_H / 2;
  glow(ctx, cx, cy, 92, "rgba(255,190,90,0.35)");
  circle(ctx, cx, cy, 56, "#2a2150");
  ctx.strokeStyle = "#ffd76e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(246,234,210,0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 47, 0, Math.PI * 2);
  ctx.stroke();
  text(String(remaining()), cx, cy - 13, 46, "#ffd76e", "center");
  text(remaining() === 1 ? "LEFT" : "LEFT", cx, cy + 24, 16, "#f6ead2", "center");
  text("of " + scene().diffs.length, cx, cy + 42, 12, "#b8aede", "center", "normal");
}

function drawHud(t) {
  text("LANTERN TWINS", 26, 42, 27, "#ffd76e", "left");
  text(scene().name + "  ·  " + difficulty().name, 26, 68, 15, "#cfc4f2", "left", "normal");
  // Score, combo, hints pills.
  const pills = [
    ["SCORE", String(game.score)],
    ["COMBO" + (game.combo >= 4 ? " FEVER" : ""), "x" + Math.max(1, game.combo)],
    ["HINTS", "✦".repeat(game.hintsLeft) + "·".repeat(Math.max(0, difficulty().hints - game.hintsLeft))],
  ];
  pills.forEach(([label, value], i) => {
    const x = 430 + i * 168;
    pill(x, 24, 154, 52, "rgba(53,44,94,0.92)", "#6e5fa8");
    text(label, x + 77, 39, 12, "#b8aede", "center");
    text(value, x + 77, 61, 22, i === 1 && game.combo >= 3 ? "#ffb03a" : "#f6ead2", "center");
  });
  // Lantern timer.
  const tx = 952;
  const frac = Math.max(0, game.timeLeft / game.timeTotal);
  pill(tx, 24, 302, 52, "rgba(53,44,94,0.92)", "#6e5fa8");
  const urgent = game.timeLeft <= 20 && game.screen === "play";
  roundRect(ctx, tx + 12, 52, 212, 13, 6);
  ctx.fillStyle = "#241d42";
  ctx.fill();
  if (frac > 0) {
    roundRect(ctx, tx + 12, 52, Math.max(13, 212 * frac), 13, 6);
    ctx.fillStyle = urgent ? "#ff5d5d" : frac < 0.35 ? "#f2a03c" : "#ffd76e";
    ctx.fill();
  }
  text("LANTERN TIME", tx + 118, 39, 12, "#b8aede", "center");
  const secs = Math.ceil(game.timeLeft);
  const clock = Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0");
  text(clock, tx + 262, 51, 25, urgent ? "#ff8a8a" : "#f6ead2", "center");
}

function drawFooter(t) {
  // Progress dots: one lantern per difference.
  const diffs = scene().diffs;
  const dotGap = 44;
  const startX = VIEW_W / 2 - ((diffs.length - 1) * dotGap) / 2;
  diffs.forEach((d, i) => {
    const x = startX + i * dotGap;
    const y = 632;
    if (game.found.has(d.id)) {
      glow(ctx, x, y, 24, "rgba(255,200,110,0.45)");
      circle(ctx, x, y, 13, "#ffd76e");
      ctx.strokeStyle = "#2a2150";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - 5, y);
      ctx.lineTo(x - 1.4, y + 4);
      ctx.lineTo(x + 5.6, y - 4.4);
      ctx.stroke();
    } else {
      ctx.strokeStyle = "#8d7fc4";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.stroke();
      circle(ctx, x, y, 3, "#6e5fa8");
    }
  });
  const msg = nowSeconds() < game.messageUntil
    ? game.message
    : "Click a difference in either picture. Arrows move the crosshair, Enter marks it.";
  text(msg, VIEW_W / 2, 668, 17, "#e8e0fa", "center", "normal");
  button("hint", 26, 614, 150, 44, "✦ Hint (H)");
  button("pause", 188, 614, 150, 44, "Pause (P)");
  button("menu", 942, 614, 150, 44, "Scenes");
  button("sound", 1104, 614, 150, 44, isMuted() ? "Sound: off" : "Sound: on");
  text("Found " + game.found.size + " of " + diffs.length + "  ·  " + remaining() + " remaining",
    VIEW_W / 2, 700, 15, "#b8aede", "center", "normal");
}

function previewFor(index) {
  if (!previewCache.has(index)) {
    const c = document.createElement("canvas");
    c.width = SCENE_W;
    c.height = SCENE_H;
    const s = SCENES[index];
    const ids = new Set(s.diffs.map((d) => d.id));
    s.paint(c.getContext("2d"), 2.4, (id) => ids.has(id));
    previewCache.set(index, c);
  }
  return previewCache.get(index);
}

function drawMenu(t) {
  text("LANTERN TWINS", VIEW_W / 2, 66, 54, "#ffd76e", "center", "bold", "Georgia, serif");
  text("Spot the difference in six illustrated twin scenes", VIEW_W / 2, 104, 20, "#cfc4f2", "center", "normal");
  // Difficulty selector.
  DIFFICULTIES.forEach((d, i) => {
    const x = VIEW_W / 2 - 270 + i * 186;
    const active = game.difficulty === i;
    button("diff-" + i, x, 124, 168, 40, d.name, {
      fill: active ? "#c9862e" : "#352c5e",
      stroke: active ? "#ffd76e" : "#8d7fc4",
      color: active ? "#2a1a08" : "#f6ead2",
      size: 16,
    });
  });
  const totalStars = SCENES.reduce((sum, s) => sum + ((game.progress[s.id] || {}).stars || 0), 0);
  text("Stars earned: " + totalStars + " / " + SCENES.length * 3, VIEW_W / 2, 186, 16, "#b8aede", "center", "normal");
  // Scene cards, three across and two down.
  SCENES.forEach((s, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 52 + col * 404;
    const y = 206 + row * 222;
    const w = 372;
    const h = 202;
    const hover = game.mouse.x >= x && game.mouse.x <= x + w && game.mouse.y >= y && game.mouse.y <= y + h;
    roundRect(ctx, x, y, w, h, 16);
    ctx.fillStyle = hover ? "#3d3270" : "#2e2660";
    ctx.fill();
    ctx.strokeStyle = hover ? "#ffd76e" : "#6e5fa8";
    ctx.lineWidth = hover ? 3.4 : 2;
    ctx.stroke();
    ctx.save();
    roundRect(ctx, x + 12, y + 12, w - 24, 118, 10);
    ctx.clip();
    ctx.drawImage(previewFor(i), 0, 60, SCENE_W, 330, x + 12, y + 12, w - 24, 118);
    ctx.restore();
    text((i + 1) + ". " + s.name, x + 18, y + 152, 20, "#f6ead2", "left");
    text(s.sub, x + 18, y + 178, 14, "#b8aede", "left", "normal");
    const prog = game.progress[s.id] || { stars: 0, best: 0 };
    text("★".repeat(prog.stars) + "☆".repeat(3 - prog.stars), x + w - 18, y + 152, 20, "#ffd76e", "right");
    text(s.diffs.length + " differences", x + w - 18, y + 178, 14, "#cfc4f2", "right", "normal");
    game.buttons.push({ id: "scene-" + i, x, y, w, h });
  });
  text("Click a scene, or press 1 to 6.  Hints glow, mistakes cost time, combos raise the score.",
    VIEW_W / 2, 682, 16, "#b8aede", "center", "normal");
}

function overlayPanel(w, h) {
  ctx.fillStyle = "rgba(16,12,34,0.72)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = VIEW_W / 2 - w / 2;
  const y = VIEW_H / 2 - h / 2;
  roundRect(ctx, x, y, w, h, 22);
  ctx.fillStyle = "#2e2660";
  ctx.fill();
  ctx.strokeStyle = "#ffd76e";
  ctx.lineWidth = 3;
  ctx.stroke();
  return { x, y, w, h };
}

function drawWin(t) {
  drawPanels(t);
  drawCenterMedallion(t);
  const p = overlayPanel(560, 420);
  text("SCENE COMPLETE", VIEW_W / 2, p.y + 58, 36, "#ffd76e", "center", "bold", "Georgia, serif");
  text(scene().name, VIEW_W / 2, p.y + 96, 19, "#cfc4f2", "center", "normal");
  for (let i = 0; i < 3; i++) {
    const x = VIEW_W / 2 + (i - 1) * 84;
    const y = p.y + 152;
    const lit = i < game.stars;
    if (lit) glow(ctx, x, y, 42, "rgba(255,200,110,0.5)");
    text(lit ? "★" : "☆", x, y, 62, lit ? "#ffd76e" : "#6e5fa8", "center");
  }
  const rows = [
    ["Differences found", scene().diffs.length + " / " + scene().diffs.length],
    ["Best combo", "x" + Math.max(1, game.bestCombo)],
    ["Mistakes", String(game.mistakes)],
    ["Time bonus", "+" + game.timeBonus],
    ["Final score", String(game.score)],
  ];
  rows.forEach(([label, value], i) => {
    const y = p.y + 206 + i * 30;
    text(label, p.x + 92, y, 17, "#b8aede", "left", "normal");
    text(value, p.x + p.w - 92, y, 18, i === rows.length - 1 ? "#ffd76e" : "#f6ead2", "right");
  });
  const last = game.sceneIndex >= SCENES.length - 1;
  button("next", VIEW_W / 2 - 252, p.y + p.h - 66, 240, 48, last ? "Back to scenes" : "Next scene (N)",
    { fill: "#c9862e", stroke: "#ffd76e", color: "#2a1a08" });
  button("menu", VIEW_W / 2 + 12, p.y + p.h - 66, 240, 48, "All scenes");
}

function drawLose(t) {
  drawPanels(t);
  drawCenterMedallion(t);
  const p = overlayPanel(540, 330);
  text("THE LANTERNS FADED", VIEW_W / 2, p.y + 60, 33, "#f2a7c3", "center", "bold", "Georgia, serif");
  text(remaining() + " difference" + (remaining() === 1 ? "" : "s") + " stayed hidden in " + scene().name + ".",
    VIEW_W / 2, p.y + 104, 18, "#e8e0fa", "center", "normal");
  text("The violet rings show what was missed.", VIEW_W / 2, p.y + 134, 16, "#b8aede", "center", "normal");
  text("Score " + game.score + "  ·  found " + game.found.size + " of " + scene().diffs.length,
    VIEW_W / 2, p.y + 176, 19, "#ffd76e", "center");
  button("retry", VIEW_W / 2 - 242, p.y + p.h - 70, 230, 48, "Try again (R)",
    { fill: "#c9862e", stroke: "#ffd76e", color: "#2a1a08" });
  button("menu", VIEW_W / 2 + 12, p.y + p.h - 70, 230, 48, "All scenes");
}

function drawPaused(t) {
  drawPanels(t);
  drawCenterMedallion(t);
  const p = overlayPanel(480, 360);
  text("PAUSED", VIEW_W / 2, p.y + 58, 36, "#ffd76e", "center", "bold", "Georgia, serif");
  text(scene().name + "  ·  " + remaining() + " remaining", VIEW_W / 2, p.y + 98, 17, "#cfc4f2", "center", "normal");
  button("resume", VIEW_W / 2 - 150, p.y + 132, 300, 48, "Resume (P)", { fill: "#c9862e", stroke: "#ffd76e", color: "#2a1a08" });
  button("restart", VIEW_W / 2 - 150, p.y + 194, 300, 48, "Restart scene");
  button("help", VIEW_W / 2 - 150, p.y + 256, 300, 48, "How to play");
}

function drawHelp(t) {
  if (game.helpFrom === "play" || game.helpFrom === "paused") {
    drawPanels(t);
    drawCenterMedallion(t);
  }
  const p = overlayPanel(680, 470);
  text("HOW TO PLAY", VIEW_W / 2, p.y + 54, 34, "#ffd76e", "center", "bold", "Georgia, serif");
  const lines = [
    "The two pictures are twins, except for a handful of differences.",
    "Click a difference in either picture to ring it on both.",
    "The medallion between the pictures counts how many remain.",
    "",
    "Finds in a row build a combo; from x4, combo fever pays a bonus.",
    "Hover either picture and a magnifying loupe follows your mouse.",
    "A wrong click costs lantern time and breaks the combo.",
    "A hint (H) makes a lantern glow near one difference, for 50 points.",
    "",
    "Keyboard: arrows or WASD move the crosshair, Enter marks it,",
    "H hints, P pauses, M mutes, 1 to 6 pick a scene.",
    "Clear all six scenes on Sharp Eyes for the full lantern crown.",
  ];
  lines.forEach((line, i) => {
    text(line, VIEW_W / 2, p.y + 104 + i * 29, 17, "#e8e0fa", "center", "normal");
  });
  button("close-help", VIEW_W / 2 - 120, p.y + p.h - 66, 240, 48, "Back",
    { fill: "#c9862e", stroke: "#ffd76e", color: "#2a1a08" });
}

function draw(t) {
  game.buttons = [];
  drawBackdrop(t);
  if (game.screen === "menu") {
    drawMenu(t);
    button("help", 1104, 652, 150, 44, "How to play");
    return;
  }
  drawHud(t);
  if (game.screen === "play") {
    drawPanels(t);
    drawCenterMedallion(t);
    drawFooter(t);
    drawLoupe();
  } else if (game.screen === "win") {
    drawWin(t);
    drawHud(t);
  } else if (game.screen === "lose") {
    drawLose(t);
    drawHud(t);
  } else if (game.screen === "paused") {
    drawPaused(t);
    drawHud(t);
  } else if (game.screen === "help") {
    drawHelp(t);
    drawHud(t);
  }
}

// ---------- input ----------

function toView(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
  const ox = (rect.width - VIEW_W * scale) / 2;
  const oy = (rect.height - VIEW_H * scale) / 2;
  return { x: (clientX - rect.left - ox) / scale, y: (clientY - rect.top - oy) / scale };
}

function panelAt(x, y) {
  for (let panel = 0; panel < 2; panel++) {
    if (x >= PANEL_X[panel] && x <= PANEL_X[panel] + SCENE_W && y >= PANEL_Y && y <= PANEL_Y + SCENE_H) {
      return { panel, x: x - PANEL_X[panel], y: y - PANEL_Y };
    }
  }
  return null;
}

function pressButton(id) {
  playClick();
  if (id.startsWith("scene-")) startScene(Number(id.slice(6)));
  else if (id.startsWith("diff-")) { game.difficulty = Number(id.slice(5)); }
  else if (id === "hint") useHint();
  else if (id === "pause" && game.screen === "play") game.screen = "paused";
  else if (id === "resume") game.screen = "play";
  else if (id === "restart" || id === "retry") startScene(game.sceneIndex);
  else if (id === "menu") game.screen = "menu";
  else if (id === "sound") setMuted(!isMuted());
  else if (id === "help") { game.helpFrom = game.screen; game.screen = "help"; }
  else if (id === "close-help") game.screen = game.helpFrom === "help" ? "menu" : game.helpFrom;
  else if (id === "next") {
    if (game.sceneIndex >= SCENES.length - 1) game.screen = "menu";
    else startScene(game.sceneIndex + 1);
  }
}

canvas.addEventListener("pointermove", (event) => {
  const p = toView(event.clientX, event.clientY);
  game.mouse.x = p.x;
  game.mouse.y = p.y;
  const hit = panelAt(p.x, p.y);
  game.mouse.panel = hit ? hit.panel : -1;
});

canvas.addEventListener("pointerdown", (event) => {
  const p = toView(event.clientX, event.clientY);
  game.mouse.x = p.x;
  game.mouse.y = p.y;
  for (let i = game.buttons.length - 1; i >= 0; i--) {
    const b = game.buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  const hit = panelAt(p.x, p.y);
  if (hit && game.screen === "play") {
    game.crosshair.x = hit.x;
    game.crosshair.y = hit.y;
    markAt(hit.panel, hit.x, hit.y);
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
  if (game.screen === "menu") {
    const n = Number(key);
    if (n >= 1 && n <= SCENES.length) startScene(n - 1);
    else if (key === "d") game.difficulty = (game.difficulty + 1) % DIFFICULTIES.length;
    return;
  }
  if (key === "m") { setMuted(!isMuted()); return; }
  if (key === "escape") {
    if (game.screen === "help") game.screen = game.helpFrom;
    else if (game.screen === "play") game.screen = "paused";
    else if (game.screen === "paused") game.screen = "play";
    return;
  }
  if (key === "p") {
    if (game.screen === "play") game.screen = "paused";
    else if (game.screen === "paused") game.screen = "play";
    return;
  }
  if (game.screen === "win" && key === "n") { pressButton("next"); return; }
  if ((game.screen === "lose" || game.screen === "paused") && key === "r") {
    startScene(game.sceneIndex);
    return;
  }
  if (game.screen !== "play") return;
  const step = event.shiftKey ? 4 : 15;
  const move = (dx, dy) => {
    game.crosshair.active = true;
    game.crosshair.x = Math.min(SCENE_W - 6, Math.max(6, game.crosshair.x + dx));
    game.crosshair.y = Math.min(SCENE_H - 6, Math.max(6, game.crosshair.y + dy));
  };
  if (key === "arrowleft" || key === "a") move(-step, 0);
  else if (key === "arrowright" || key === "d") move(step, 0);
  else if (key === "arrowup" || key === "w") move(0, -step);
  else if (key === "arrowdown" || key === "s") move(0, step);
  else if (key === "enter" || key === " ") markAt(0, game.crosshair.x, game.crosshair.y);
  else if (key === "h") useHint();
});

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener("resize", resize);
resize();

// ---------- screenshot staging (?shot=...) ----------
// Deterministic scenes for the entry screenshots: a fixed clock, staged
// finds and scores, and no running timer. Normal play never sets these.

function stageShot() {
  const params = new URLSearchParams(location.search);
  const shot = params.get("shot");
  if (!shot) return false;
  game.frozen = true;
  game.frozenTime = 2.4;
  if (shot === "menu") {
    game.progress = {
      harbor: { stars: 3, best: 1450 },
      market: { stars: 2, best: 1320 },
      observatory: { stars: 2, best: 1510 },
    };
    game.screen = "menu";
    return true;
  }
  const index = Math.min(SCENES.length - 1, Math.max(0, Number(params.get("scene") || 0)));
  startScene(index);
  const foundCount = Math.min(scene().diffs.length, Math.max(0, Number(params.get("found") || 0)));
  for (let i = 0; i < foundCount; i++) {
    game.found.add(scene().diffs[i].id);
    game.foundAt.set(scene().diffs[i].id, game.frozenTime - 2);
  }
  game.combo = Number(params.get("combo") || foundCount);
  game.bestCombo = game.combo;
  game.score = Number(params.get("score") || foundCount * 150);
  game.timeLeft = Number(params.get("time") || Math.round(game.timeTotal * 0.62));
  game.hintsLeft = Number(params.get("hints") || 2);
  game.crosshair.active = params.get("crosshair") === "1";
  const loupe = params.get("loupe");
  if (loupe) {
    const [lx, ly] = loupe.split(",").map(Number);
    game.mouse.x = lx;
    game.mouse.y = ly;
    const hit = panelAt(lx, ly);
    game.mouse.panel = hit ? hit.panel : -1;
  }
  if (foundCount > 0) {
    const d = scene().diffs[foundCount - 1];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      game.particles.push({
        panel: i % 2, x: d.x + Math.cos(a) * 30, y: d.y + Math.sin(a) * 30,
        vx: 0, vy: 0, born: game.frozenTime - 0.1, life: 4,
        color: i % 3 ? "#ffd76e" : "#fff3cf", r: 3,
      });
    }
    game.floaters.push({ panel: 1, x: d.x, y: d.y - d.r - 16, text: "+175", born: game.frozenTime - 0.2 });
  }
  game.message = remaining() > 0
    ? "Found! " + remaining() + " differences still hiding."
    : "Every difference found.";
  game.messageUntil = game.frozenTime + 60;
  if (shot === "win") {
    game.found = new Set(scene().diffs.map((d) => d.id));
    for (const d of scene().diffs) game.foundAt.set(d.id, game.frozenTime - 2);
    game.combo = scene().diffs.length;
    game.bestCombo = scene().diffs.length;
    game.timeBonus = 740;
    game.score = 2180;
    game.stars = 3;
    game.mistakes = 1;
    game.screen = "win";
  }
  return true;
}

const staged = stageShot();

let lastFrame = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  if (!game.frozen && game.screen === "play") {
    game.timeLeft -= dt;
    const secs = Math.ceil(game.timeLeft);
    if (secs <= 10 && secs > 0 && secs !== game.lastTickSecond) {
      game.lastTickSecond = secs;
      playTick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      loseScene();
    }
  }
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  ctx.setTransform(scale, 0, 0, scale,
    (canvas.width - VIEW_W * scale) / 2, (canvas.height - VIEW_H * scale) / 2);
  draw(game.frozen ? game.frozenTime : nowMs / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

if (!staged) announce("Lantern Twins. Pick a scene to start the hunt.");
