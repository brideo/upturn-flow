import { existsSync, readdirSync } from "node:fs";
import { catalogs, json, preset } from "./contracts.js";
import { safe, redact } from "./io.js";

const folder = ".upturn-flow/flows";
const pattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

export function projectFlows() {
  const flows = catalogs().flows;
  if (!existsSync(safe(folder))) return [];
  return readdirSync(folder)
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => {
      const name = file.slice(0, -5);
      if (!pattern.test(name) || flows.has(name))
        throw Error("Invalid or reserved project flow name " + name);
      const definition = preset.parse(json(safe(folder + "/" + file)));
      const base = flows.get(definition.workflow);
      if (!base) throw Error("Unknown base workflow for " + name);
      if (base.page && !definition.path && !definition.pending.length)
        throw Error("Missing route for " + name);
      if (!base.page && definition.path)
        throw Error("Unexpected route for " + name);
      if (
        definition.path &&
        (new URL(definition.path, "http://localhost").pathname !==
          definition.path ||
          /%(?:2f|5c|00)/i.test(definition.path))
      )
        throw Error("Use a normalised local route for " + name);
      const text = JSON.stringify(definition);
      if (redact(text) !== text)
        throw Error("Remove sensitive data from " + name);
      return { name, ...definition };
    });
}

export function resolveFlow(
  name: string,
  options: { path?: string; brief?: string },
) {
  if (catalogs().flows.has(name)) return { workflow: name, options };
  const selected = projectFlows().find((flow) => flow.name === name);
  if (!selected) throw Error("Unknown workflow " + name);
  if (selected.pending.length)
    throw Error(
      "Unresolved setup decisions for " +
        name +
        ": " +
        selected.pending.join(" / "),
    );
  if (options.path && options.path !== selected.path)
    throw Error("Project flow route differs from --path");
  const brief = [
    "Project flow " + name,
    selected.brief,
    ...selected.criteria.map((value) => "- " + value),
    options.brief,
  ]
    .filter(Boolean)
    .join("\n");
  return {
    workflow: selected.workflow,
    options: { ...options, path: selected.path, brief },
  };
}
