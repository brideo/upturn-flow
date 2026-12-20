import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { delimiter, isAbsolute, join } from "node:path";

export const roots: Record<string, string> = {
  codex: ".agents",
  "claude-code": ".claude",
  cursor: ".cursor",
  "github-copilot": ".github",
  windsurf: ".windsurf",
  "gemini-cli": ".gemini",
  opencode: ".opencode",
  cline: ".cline",
  "roo-code": ".roo",
  universal: ".upturn-flow",
};
export const tools = Object.keys(roots);
const binaries: Record<string, string> = {
  codex: "codex",
  "claude-code": "claude",
  "github-copilot": "copilot",
  cursor: "cursor",
  windsurf: "windsurf",
  "gemini-cli": "gemini",
  opencode: "opencode",
  cline: "cline",
};

export function discover(probe: boolean) {
  const versions: Record<string, string> = {};
  const detected = tools.filter((id) => {
    const binary = binaries[id];
    const found =
      binary &&
      process.env.PATH?.split(delimiter).some(
        (dir) =>
          isAbsolute(dir) &&
          existsSync(
            join(dir, binary + (process.platform === "win32" ? ".exe" : "")),
          ),
      );
    if (found && probe && ["codex", "claude-code"].includes(id)) {
      const result = spawnSync(binary, ["--version"], {
        encoding: "utf8",
        timeout: 4000,
      });
      versions[id] = result.stdout?.match(/\d+\.\d+\.\d+/)?.[0] ?? "unknown";
    }
    return found || (id !== "universal" && existsSync(roots[id]));
  });
  return { versions, detected };
}

export function headless(tool: string, review: boolean): string[] {
  if (tool === "codex")
    return [
      "codex",
      "exec",
      "--ephemeral",
      "--sandbox",
      review ? "read-only" : "workspace-write",
      "--color",
      "never",
      "-",
    ];
  if (tool === "claude-code")
    return [
      "claude",
      "-p",
      "--restricted",
      "--strict-mcp-config",
      "--no-session-persistence",
      "--output-format",
      "text",
      "--permission-mode",
      review ? "dontAsk" : "acceptEdits",
      "--tools",
      review ? "Read,Glob,Grep" : "Read,Glob,Grep,Edit,Write",
    ];
  throw Error("No headless adapter for " + tool + ". Use assisted mode.");
}

export function render(
  tool: string,
  skills: Map<string, string>,
  version: string,
) {
  const files: Record<string, string> = {};
  const base = roots[tool];
  const guide =
    "Use the installed Upturn Flow specialist skills for the selected workflow. Run upturn-flow list workflows and upturn-flow run <flow> --mode assisted. Read the task pack, follow project scope, use independent reviewers and resume with upturn-flow resume <run-id>. Never declare completion without the final passing report.\n";
  for (const [file, content] of skills)
    files[base + "/skills/" + file] = content;
  if (tool === "cursor")
    files[".cursor/rules/upturn-flow.mdc"] =
      "---\ndescription: Upturn Flow engineering workflows\nalwaysApply: false\n---\n" +
      guide;
  if (tool === "windsurf")
    files[".windsurf/workflows/upturn-flow.md"] =
      "---\ndescription: Run Upturn Flow\n---\n" + guide;
  if (tool === "opencode") files[".opencode/commands/upturn-flow.md"] = guide;
  if (tool === "cline") files[".clinerules/upturn-flow.md"] = guide;
  if (tool === "roo-code") files[".roo/rules/upturn-flow.md"] = guide;
  if (tool === "github-copilot")
    files[".github/instructions/upturn-flow.instructions.md"] =
      '---\napplyTo: "**"\n---\n' + guide;
  if (tool === "universal") files[".upturn-flow/INSTRUCTIONS.md"] = guide;
  if (tool === "claude-code") {
    const market = ".upturn-flow/marketplace/";
    const name = "upturn-flow";
    files[market + ".claude-plugin/marketplace.json"] =
      JSON.stringify(
        {
          name: "upturn-private",
          description: "Private Upturn Flow engineering skills",
          owner: { name: "Upturn Studio" },
          plugins: [{ name, source: "./plugin", version }],
        },
        null,
        2,
      ) + "\n";
    files[market + "plugin/.claude-plugin/plugin.json"] =
      JSON.stringify(
        {
          name,
          version,
          author: { name: "Upturn Studio" },
          description: "Engineering workflows",
        },
        null,
        2,
      ) + "\n";
    for (const [file, content] of skills)
      files[market + "plugin/skills/" + file] = content;
  }
  return files;
}
