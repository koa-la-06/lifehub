#!/usr/bin/env node
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, cpSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const project = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = process.env.LIFE_DATA_DIR || join(homedir(), "life-hub", "data");
const pidDir = join(dataDir, ".runtime");
const appPid = join(pidDir, "app.pid");
const whisperPid = join(pidDir, "whisper.pid");
const port = Number(process.env.PORT || 4317);
const url = `http://127.0.0.1:${port}`;
mkdirSync(pidDir, { recursive: true });

function alive(file) {
  try { const pid = Number(readFileSync(file, "utf8").trim()); process.kill(pid, 0); return pid; } catch { return null; }
}
function stop(file, label) {
  const pid = alive(file);
  if (!pid) { console.log(`${label} is not running.`); try { rmSync(file); } catch {} return; }
  try { process.kill(process.platform === "win32" ? pid : -pid, "SIGTERM"); } catch { try { process.kill(pid, "SIGTERM"); } catch {} }
  try { rmSync(file); } catch {}
  console.log(`Stopped ${label}.`);
}
function browserOpen(target) {
  const commands = process.platform === "darwin" ? ["open", target] : process.platform === "win32" ? ["cmd", "/c", "start", "", target] : ["xdg-open", target];
  const child = spawn(commands[0], commands.slice(1), { detached: true, stdio: "ignore" }); child.unref();
}
function startWhisper() {
  const py = join(project, "whisper-service", ".venv", "bin", "python");
  if (!existsSync(py)) { console.log("Whisper is not installed yet. See whisper-service/README.md to enable offline transcription."); return; }
  if (alive(whisperPid)) return;
  const child = spawn(py, [join(project, "whisper-service", "service.py")], { cwd: project, env: { ...process.env, WHISPER_MODEL: process.env.WHISPER_MODEL || "small" }, detached: true, stdio: "ignore" });
  child.unref(); if (child.pid) writeFileSync(whisperPid, String(child.pid));
}

const command = process.argv[2] || "start";
if (command === "stop") { stop(appPid, "Life Hub"); stop(whisperPid, "Whisper service"); process.exit(0); }
if (command === "status") { const app = alive(appPid); const whisper = alive(whisperPid); console.log(`Life Hub: ${app ? `running at ${url} (PID ${app})` : "stopped"}`); console.log(`Whisper: ${whisper ? `running (PID ${whisper})` : "not running"}`); process.exit(0); }
if (command === "backup") {
  if (alive(appPid)) {
    try {
      const response = await fetch(`${url}/api/backup`, { method: "POST", signal: AbortSignal.timeout(30000) });
      const result = await response.json();
      if (response.ok) { console.log(`Backup created at ${result.path}`); process.exit(0); }
      console.error(result.error || "The app could not create the backup."); process.exit(1);
    } catch (error) { console.error(`Backup failed: ${error instanceof Error ? error.message : error}`); process.exit(1); }
  }
  const stamp = new Date().toISOString().replaceAll(":", "-").replaceAll(".", "-").slice(0, 19);
  const source = dataDir; const target = join(dataDir, "backups", stamp); mkdirSync(target, { recursive: true });
  if (existsSync(join(source, "life.db"))) cpSync(join(source, "life.db"), join(target, "life.db"));
  for (const suffix of ["-wal", "-shm"]) if (existsSync(join(source, `life.db${suffix}`))) cpSync(join(source, `life.db${suffix}`), join(target, `life.db${suffix}`));
  if (existsSync(join(source, "audio"))) cpSync(join(source, "audio"), join(target, "audio"), { recursive: true });
  console.log(`Backup created at ${target}`); process.exit(0);
}
if (command !== "start") { console.log("Usage: life [start|stop|status|backup]"); process.exit(2); }
if (alive(appPid)) { startWhisper(); console.log(`Life Hub is already running at ${url}`); browserOpen(url); process.exit(0); }
if (!existsSync(join(project, ".next", "BUILD_ID"))) {
  console.log("Preparing Life Hub for its first run (building the local app)…");
  const build = spawnSync("npm", ["run", "build"], { cwd: project, stdio: "inherit", env: { ...process.env, LIFE_DATA_DIR: dataDir } });
  if (build.status !== 0) { console.error("Build failed. Resolve the build output above, then run `life` again."); process.exit(build.status || 1); }
}
const app = spawn("npm", ["run", "start", "--", "--port", String(port)], { cwd: project, detached: true, stdio: "ignore", env: { ...process.env, LIFE_DATA_DIR: dataDir, PORT: String(port), HOSTNAME: "127.0.0.1" } });
app.unref(); if (app.pid) writeFileSync(appPid, String(app.pid));
startWhisper();
console.log(`Starting Life Hub at ${url}`);
let attempts = 0;
const poll = async () => {
  try { const response = await fetch(url, { signal: AbortSignal.timeout(900) }); if (response.ok) { browserOpen(url); console.log("Your little space is ready."); return; } } catch {}
  attempts += 1;
  if (attempts > 40) { console.error(`Life Hub did not respond at ${url}. Try [1mlife status[0m.`); process.exitCode = 1; return; }
  setTimeout(poll, 500);
};
void poll();
