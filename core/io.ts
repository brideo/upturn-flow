import * as fs from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { dirname, isAbsolute } from "node:path";
import { read } from "./contracts.js";
export const hash = (s: string | Buffer) =>
  createHash("sha256").update(s).digest("hex");
export function safe(path: string) {
  if (isAbsolute(path) || /[\\\x00-\x1f]/.test(path))
    throw Error("Unsafe path");
  let p = "";
  for (const part of path.split("/")) {
    if (!part || part === "." || part === ".." || part.toLowerCase() === ".git")
      throw Error("Unsafe path " + path);
    p = p ? p + "/" + part : part;
    if (fs.lstatSync(p, { throwIfNoEntry: false })?.isSymbolicLink())
      throw Error("Symlink " + p);
  }
  return p;
}
export function mkdir(p: string) {
  fs.mkdirSync(safe(p), { recursive: true, mode: 0o700 });
}
export function write(p: string, value: unknown) {
  safe(p);
  if (dirname(p) !== ".") mkdir(dirname(p));
  const temp = p + "." + randomUUID();
  fs.writeFileSync(
    temp,
    typeof value === "string" ? value : JSON.stringify(value, null, 2) + "\n",
    { flag: "wx", mode: 0o600 },
  );
  fs.renameSync(temp, p);
}
// Publish a complete PID atomically. Serialise only stale-owner removal:
// a delayed contender must never unlink a freshly acquired lock.
function acquire(path: string) {
  const runs = safe(".upturn-flow/runs");
  mkdir(runs);
  const temp = runs + "/.lock-" + randomUUID();
  fs.writeFileSync(temp, String(process.pid), { flag: "wx", mode: 0o600 });
  function publish() {
    try {
      fs.linkSync(temp, safe(path));
    } catch (e: any) {
      if (e.code === "EEXIST") throw Error("Another run active");
      throw e;
    }
  }
  try {
    if (!fs.existsSync(path)) {
      publish();
      return;
    }
    const guard = safe(runs + "/.recover");
    try {
      fs.mkdirSync(guard);
    } catch (e: any) {
      if (e.code === "EEXIST")
        throw Error(
          "Lock recovery in progress. Inspect " + guard + " if interrupted.",
        );
      throw e;
    }
    try {
      if (fs.existsSync(safe(path))) {
        const stat = fs.lstatSync(path);
        if (!stat.isFile() || stat.size > 12) throw Error("Invalid lock");
        const owner = read(path);
        const pid = Number(owner);
        if (!/^[1-9]\d*$/.test(owner) || pid > 2147483647)
          throw Error("Invalid lock");
        try {
          process.kill(pid, 0);
          throw Error("Another run active");
        } catch (e: any) {
          if (e.code !== "ESRCH") throw e;
        }
        if (read(safe(path)) !== owner) throw Error("Lock owner changed");
        fs.unlinkSync(path);
      }
      publish();
    } finally {
      fs.rmdirSync(guard);
    }
  } finally {
    fs.unlinkSync(temp);
  }
}
export async function lock(fn: () => Promise<unknown>) {
  const path = safe(".upturn-flow/busy");
  acquire(path);
  const owner = fs.lstatSync(path);
  try {
    return await fn();
  } finally {
    const current = fs.lstatSync(safe(path), { throwIfNoEntry: false });
    if (
      current?.ino === owner.ino &&
      current.dev === owner.dev &&
      read(path) === String(process.pid)
    )
      fs.unlinkSync(path);
  }
}
export function snapshot() {
  const list = execFileSync(
    "git",
    ["ls-files", "-z", "-co", "--exclude-standard"],
    { encoding: "utf8", maxBuffer: 32e6 },
  )
    .split("\0")
    .filter(Boolean)
    .sort();
  const files: Record<string, string> = Object.create(null);
  for (const path of list) {
    if (path.startsWith(".upturn-flow/runs/") || path === ".upturn-flow/busy")
      continue;
    const stat = fs.lstatSync(path, { throwIfNoEntry: false });
    if (!stat) continue;
    if (!stat.isFile()) throw Error("Unsupported link or submodule " + path);
    files[path] = hash(fs.readFileSync(safe(path))) + ":" + stat.mode;
  }
  return files;
}
export const diff = (a: Record<string, string>, b: Record<string, string>) =>
  [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(
    (k) => a[k] !== b[k],
  );
export function redact(s: string) {
  return s
    .replace(
      /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g,
      "[redacted]",
    )
    .replace(
      /(authorization|cookie|password|passwd|api[_-]?key|secret|token|credential|signature|session[_-]?id|private[_-]?key)\s*["']?\s*[:=]\s*[^\r\n]*/gi,
      "$1=[redacted]",
    )
    .replace(
      /(--(?:token|password|api-key|secret|auth)\s+)(?:"[^"]*"|'[^']*'|\S+)/gi,
      "$1[redacted]",
    )
    .replace(/([a-z][\w+.-]{0,20}:\/\/)[^/\s@]+@/gi, "$1[redacted]@")
    .replace(/\b(?:bearer|basic)\s+[a-z0-9._~+/-]+=*/gi, "[redacted]")
    .replace(
      /(?:sk-|sk_live_|rk_live_|gh[pousr]_|AKIA|ASIA|github_pat_|xox[baprs]-|AIza)[\w-]{10,}|\beyJ[\w-]+\.[\w-]+\.[\w-]+|[\w.+-]{1,254}@[\w.-]+\.\w+/g,
      "[redacted]",
    );
}
export const abort = new AbortController();
export async function execute(
  argv: string[],
  input: string,
  ms: number,
  provider = false,
) {
  if (!Number.isFinite(ms) || ms <= 0 || abort.signal.aborted)
    throw Error("Budget expired");
  const start = Date.now();
  return new Promise<{
    output: string;
    code: number | null;
    duration: number;
    error: string;
  }>((done) => {
    let output = "",
      error = "",
      stopping = false;
    const env = Object.fromEntries(
      ["HOME", "PATH", "TMPDIR", "LANG", "SystemRoot"].map((k) => [
        k,
        process.env[k],
      ]),
    );
    const windows = process.platform === "win32";
    const sub = spawn(argv[0], argv.slice(1), {
      env,
      detached: !windows,
      shell: false,
      windowsHide: true,
    });
    function stop(reason: string) {
      if (stopping) return;
      stopping = true;
      error = reason;
      if (sub.pid) {
        try {
          if (!windows) process.kill(-sub.pid, "SIGKILL");
          else sub.kill("SIGKILL");
        } catch {
          try {
            sub.kill("SIGKILL");
          } catch {
            /* already exited */
          }
        }
      }
      // Descendants may have escaped the process group while holding pipes.
      sub.stdin.destroy();
      sub.stdout.destroy();
      sub.stderr.destroy();
    }
    const cancel = () => stop("Cancelled");
    const timer = setTimeout(() => stop("Timed out"), Math.min(ms, 2147483647));
    abort.signal.addEventListener("abort", cancel, { once: true });
    sub.on("error", (e) => {
      if (!stopping) error = redact(e.message);
    });
    sub.stdin.on("error", () => {});
    sub.stdin.end(input);
    for (const stream of provider ? [sub.stdout] : [sub.stdout, sub.stderr]) {
      stream.setEncoding("utf8");
      stream.on("error", () => stop("Output stream failed"));
      stream.on("data", (chunk: string) => {
        if (output.length + chunk.length > 64000 && provider)
          stop("Provider response too large");
        if (output.length < 64000)
          output += chunk.slice(0, 64000 - output.length);
      });
    }
    if (provider) sub.stderr.resume();
    sub.on("close", (code) => {
      clearTimeout(timer);
      abort.signal.removeEventListener("abort", cancel);
      done({
        output: provider ? output : redact(output),
        code: error ? null : code,
        duration: Date.now() - start,
        error,
      });
    });
  });
}
