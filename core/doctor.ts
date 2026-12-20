import { createRequire } from "node:module";
import { accessSync, constants, existsSync } from "node:fs";
import { delimiter, join } from "node:path";
import { connect } from "node:net";
import type { Config } from "./contracts.js";
function installed(binary: string) {
  const names =
    process.platform === "win32" ? [binary, binary + ".exe"] : [binary];
  const dirs = binary.includes("/")
    ? [""]
    : (process.env.PATH?.split(delimiter) ?? []);
  return dirs.some((dir) =>
    names.some((name) => {
      try {
        accessSync(join(dir, name), constants.X_OK);
        return true;
      } catch {
        return false;
      }
    }),
  );
}
async function preview(raw: string) {
  const u = new URL(raw);
  if (
    !["localhost", "127.0.0.1", "[::1]"].includes(u.hostname) ||
    u.username ||
    u.password ||
    !["http:", "https:"].includes(u.protocol)
  )
    return "outside local scope";
  return new Promise<string>((done) => {
    const s = connect({
      host: u.hostname.replace(/[\[\]]/g, ""),
      port: Number(u.port || (u.protocol === "https:" ? 443 : 80)),
    });
    function finish(label: string) {
      s.destroy();
      done(label);
    }
    s.setTimeout(1500, () => finish("timeout"));
    s.once("connect", () => finish("TCP reachable"));
    s.once("error", () => finish("unreachable"));
  });
}
export async function doctor(cfg: Config) {
  let browser = false;
  try {
    const pw = createRequire(import.meta.url)("playwright");
    browser = existsSync(
      process.env.PLAYWRIGHT_EXECUTABLE_PATH ?? pw.chromium.executablePath(),
    );
  } catch {}
  return {
    node: process.version,
    browser,
    lighthouse: installed("lighthouse"),
    preview: await preview(cfg.web.base_url),
    commands: Object.fromEntries(
      Object.entries(cfg.quality.commands).map(([id, [command]]) => [
        id,
        installed(command),
      ]),
    ),
  };
}
