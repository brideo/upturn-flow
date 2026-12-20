import { statSync, readFileSync } from "node:fs";
import type { Result } from "../core/contracts.js";
import { safe } from "../core/io.js";

// Narrow local signal. Never copy the matching value to disk or subprocesses.
export function secrets(files: string[]): Result {
  const matches: string[] = [];
  let examined = 0,
    excluded = 0;
  for (const name of files) {
    const path = safe(name);
    if (statSync(path).size > 2_000_000) {
      excluded++;
      continue;
    }
    const data = readFileSync(path);
    if (data.includes(0)) {
      excluded++;
      continue;
    }
    examined++;
    const pattern =
      /-----BEGIN (?:OPENSSH |RSA |EC |ENCRYPTED )?PRIVATE KEY-----|\b(?:gh[pousr]_[\w]{30,}|github_pat_[\w]{50,}|sk_live_[\w]{20,}|AKIA[A-Z0-9]{16})\b/;
    const line = data
      .toString()
      .split("\n")
      .findIndex((s) => pattern.test(s));
    if (line !== -1) matches.push(name + ":" + (line + 1));
  }
  return {
    id: "secret-scan",
    status: matches.length ? "fail" : "pass",
    reason:
      "Recognisable private keys and selected token formats in Git-visible text up to 2 MB",
    metrics: { matches, examined, excluded },
  };
}
