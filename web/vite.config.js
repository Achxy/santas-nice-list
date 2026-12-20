import { readFileSync } from "node:fs";
import { format } from "prettier";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { paperDiagrams } from "./build/paper-diagrams.js";

// Only these reviewed ranges from the backend belong in the public site.
function excerpt(file, first, last, expected) {
  const lines = readFileSync(
    new URL("../backend/" + file, import.meta.url),
    "utf8",
  ).split(/\r?\n/);
  const slice = lines.slice(first - 1, last);
  const indent = Math.min(
    ...slice.filter((s) => s.trim()).map((s) => s.search(/\S/)),
  );
  const code = slice.map((s) => s.slice(indent)).join("\n");
  if (!code.includes(expected) || slice.length !== last - first + 1)
    throw Error("Update research excerpt for " + file);
  return { file: "backend/" + file, first, last, code };
}
function readExcerpts() {
  return {
    santa: [
      excerpt("src/engine.mjs", 6, 10, "allowedMatrix"),
      excerpt("src/steps.mjs", 27, 30, "leanCheckImpossible"),
    ],
    zk: [
      excerpt("src/steps.mjs", 61, 66, "await seal"),
      excerpt("src/common.mjs", 35, 38, "EncryptionContext"),
    ],
    lean: [
      excerpt("policies/santa.cedar", 4, 11, "nobody-else-reads-assignments"),
    ],
    vgd: [
      excerpt("test/diff.test.mjs", 14, 17, "MISMATCH"),
      excerpt("src/steps.mjs", 46, 52, "LeanRejected"),
    ],
    cedar: [
      excerpt("src/common.mjs", 61, 67, "IsAuthorizedCommand"),
      excerpt("src/api.mjs", 112, 120, "Denied by Cedar policy"),
    ],
  };
}
export default defineConfig(async () => {
  const excerpts = readExcerpts();
  for (const item of Object.values(excerpts).flat()) {
    if (item.file.endsWith(".mjs")) {
      item.code = (
        await format(
          item.code.replace(
            "JSON.stringify({ cand,",
            "JSON.stringify({\n cand,",
          ),
          { parser: "babel", printWidth: 46 },
        )
      ).trimEnd();
    } else {
      item.code = item.code
        .replace(/^\/\/ (.+)$/gm, (_, text) =>
          text
            .match(/.{1,41}(?:\s+|$)/g)
            .map((line) => "// " + line.trim())
            .join("\n"),
        )
        .replace(
          /^((?:permit|forbid)) \(principal, (.*), resource\)$/gm,
          "$1 (\n  principal,\n  $2,\n  resource\n)",
        );
    }
  }
  return {
    plugins: [react(), paperDiagrams()],
    define: { __RESEARCH_EXCERPTS__: JSON.stringify(excerpts) },
  };
});
