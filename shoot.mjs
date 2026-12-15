// Screenshot capture for Lantern Twins: serves game/ on a loopback port,
// renders each staged shot in headless Chrome at 1280x720, and re-encodes
// to JPEG under the 256 KiB gate cap. The shots are real renders of the
// game's own code via its ?shot= staging parameters.

import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, unlinkSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const gameRoot = join(root, "game");
const outDir = join(root, "screenshots");
const shots = JSON.parse(readFileSync(join(root, "shots.json"), "utf8")).shots;

const chromeCandidates = [
  process.env.CHROME_BIN,
  join(homedir(), ".cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell"),
  join(homedir(), ".cache/ms-playwright/chromium-1255/chrome-linux64/chrome"),
  "/opt/meta-chromium/chrome",
].filter(Boolean);
const chrome = chromeCandidates.find((p) => existsSync(p));
if (!chrome) {
  console.error("no Chrome/Chromium found; set CHROME_BIN");
  process.exit(1);
}

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    let path = decodeURIComponent(url.pathname);
    if (path === "/") path = "/index.html";
    const file = normalize(join(gameRoot, path));
    if (!file.startsWith(gameRoot)) { res.writeHead(403).end(); return; }
    const body = await readFile(file);
    res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
mkdirSync(outDir, { recursive: true });

function runChrome(args) {
  return new Promise((resolve) => {
    const child = spawn(chrome, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stderr = "";
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    const timer = setTimeout(() => child.kill("SIGKILL"), 60000);
    child.on("close", (status) => { clearTimeout(timer); resolve({ status, stderr }); });
    child.on("error", (error) => { clearTimeout(timer); resolve({ status: 1, stderr: String(error) }); });
  });
}

for (const shot of shots) {
  const png = join(outDir, shot.file.replace(/\.jpg$/, ".png"));
  const jpg = join(outDir, shot.file);
  const url = "http://127.0.0.1:" + port + "/" + shot.query;
  const run = await runChrome([
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--no-proxy-server",
    "--disable-dev-shm-usage",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--window-size=1280,720",
    "--virtual-time-budget=4000",
    "--screenshot=" + png,
    url,
  ]);
  if (run.status !== 0) {
    console.error("chrome failed for " + shot.file + ": " + run.stderr.slice(-600));
    process.exitCode = 1;
    continue;
  }
  let quality = 3;
  for (;;) {
    const conv = spawnSync("ffmpeg", ["-y", "-v", "error", "-i", png, "-q:v", String(quality), jpg],
      { encoding: "utf8", timeout: 30000 });
    if (conv.status !== 0) {
      console.error("ffmpeg failed for " + shot.file + ": " + conv.stderr);
      process.exitCode = 1;
      break;
    }
    const size = statSync(jpg).size;
    if (size <= 262144 || quality >= 16) {
      console.log(shot.file + " " + size + " bytes (q=" + quality + ")");
      break;
    }
    quality += 2;
  }
  unlinkSync(png);
}

server.close();
