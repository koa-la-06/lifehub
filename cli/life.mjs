#!/usr/bin/env node
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, cpSync } from "node:fs";
import { homedir, userInfo } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const project = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = process.env.LIFE_DATA_DIR || join(homedir(), "life-hub", "data");
const pidDir = join(dataDir, ".runtime");
const appPid = join(pidDir, "app.pid");
const whisperPid = join(pidDir, "whisper.pid");
const port = Number(process.env.LIFE_PORT || 3000);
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
if (command === "remind") {
  const result = spawnSync(process.execPath, [join(project, "cli", "remind.mjs")], { stdio: "inherit", env: { ...process.env, LIFE_DATA_DIR: dataDir } });
  process.exit(result.status || 0);
}
if (command === "setup-reminders") {
  const script = join(project, "cli", "remind.mjs");
  const run = (binary, args) => {
    const result = spawnSync(binary, args, { stdio: "inherit", env: process.env });
    if (result.status !== 0) process.exit(result.status || 1);
  };
  if (process.platform === "linux") {
    const directory = join(homedir(), ".config", "systemd", "user");
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, "life-remind.service"), `[Unit]\nDescription=Planner local important-date reminders\n\n[Service]\nType=oneshot\nWorkingDirectory=${project}\nEnvironment=LIFE_DATA_DIR=${dataDir}\nExecStart=${process.execPath} ${script}\n`);
    writeFileSync(join(directory, "life-remind.timer"), `[Unit]\nDescription=Check Planner reminders daily and after login\n\n[Timer]\nOnCalendar=*-*-* 09:00:00\nOnStartupSec=2min\nPersistent=true\nUnit=life-remind.service\n\n[Install]\nWantedBy=timers.target\n`);
    run("systemctl", ["--user", "daemon-reload"]);
    run("systemctl", ["--user", "enable", "--now", "life-remind.timer"]);
    console.log("Installed a systemd user timer for 09:00 and after login. Missed reminders catch up at the next run.");
  } else if (process.platform === "darwin") {
    const directory = join(homedir(), "Library", "LaunchAgents");
    mkdirSync(directory, { recursive: true });
    const plist = `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict><key>Label</key><string>local.lifehub.reminders</string><key>ProgramArguments</key><array><string>${process.execPath}</string><string>${script}</string></array><key>EnvironmentVariables</key><dict><key>LIFE_DATA_DIR</key><string>${dataDir}</string></dict><key>RunAtLoad</key><true/><key>StartCalendarInterval</key><dict><key>Hour</key><integer>9</integer><key>Minute</key><integer>0</integer></dict></dict></plist>`;
    const file = join(directory, "local.lifehub.reminders.plist");
    writeFileSync(file, plist);
    run("launchctl", ["bootstrap", `gui/${userInfo().uid}`, file]);
    console.log("Installed a launchd agent for login and 09:00.");
  } else if (process.platform === "win32") {
    const commandLine = `"${process.execPath}" "${script}"`;
    run("schtasks", ["/Create", "/TN", "Planner reminders daily", "/SC", "DAILY", "/ST", "09:00", "/TR", commandLine, "/F"]);
    run("schtasks", ["/Create", "/TN", "Planner reminders at login", "/SC", "ONLOGON", "/TR", commandLine, "/F"]);
    console.log("Installed Windows Task Scheduler jobs for 09:00 and login.");
  } else {
    console.error(`Unsupported operating system: ${process.platform}`);
    process.exit(2);
  }
  console.log("The laptop must be awake for notifications; missed reminders fire after the next boot or login.");
  process.exit(0);
}
if (command !== "start") { console.log("Usage: life [start|stop|status|backup|remind|setup-reminders]"); process.exit(2); }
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
