import * as contracts from "../dist/core/contracts.js";
import { z } from "zod";
import { writeFileSync } from "node:fs";
for (const [name, value] of Object.entries(contracts))
  if (value instanceof z.ZodType)
    writeFileSync(
      "schemas/" + name + ".json",
      JSON.stringify(z.toJSONSchema(value), null, 2) + "\n",
    );
const { plan } = await import("../dist/core/plan.js");
writeFileSync(
  "schemas/plan.json",
  JSON.stringify(z.toJSONSchema(plan), null, 2) + "\n",
);
contracts.catalogs();
writeFileSync(
  "dist/cli/upturn-flow",
  "#!/usr/bin/env node\nimport './main.js'\n",
  { mode: 0o755 },
);
