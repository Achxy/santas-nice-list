// Run with node web/build/readme-diagrams.mjs after editing docs/diagrams/*.mmd.
// GitHub can display the resulting SVGs without fetching images inside Mermaid.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { DOMParser, XMLSerializer } from "@xmldom/xmldom";
import { renderMermaidSVG } from "beautiful-mermaid";

const dir = new URL("../../docs/diagrams/", import.meta.url);
const parser = new DOMParser();
const ns = "http://www.w3.org/2000/svg";
const style = `
  text { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif }
  .node > rect, .actor > rect { rx: 7px; ry: 7px }
  .node text, .actor text { font-weight: 650 }
  .node tspan + tspan { font-weight: 400; fill: var(--muted) }
  .edge-label text, .message text { font-weight: 550 }
  .message text, .block text { font-size:12px; paint-order:stroke; stroke:var(--bg); stroke-width:4; stroke-linejoin:round }
  .edge { stroke-width: 1.6 }
  .edge[data-style="thick"] { stroke-width: 2.8; stroke: #219467 }
  @media (prefers-color-scheme: dark) {
    svg:root { --bg:#0d1117 !important; --fg:#fff6e4 !important;
      --surface:#19232e !important; --border:#4b5969 !important;
      --muted:#d8e2ea !important; --line:#d6b979 !important; --accent:#ffce75 !important }
    .lean { filter: brightness(1.85) saturate(.7) }
  }
`;

function inlineArt(doc, file, x, y, size) {
  if (
    !/^(?:\.\.\/img|\.\.\/\.\.\/web\/public\/assets)\/[\w/-]+\.(svg|jpg|webp)$/.test(
      file,
    )
  )
    throw Error("Expected an image from the project assets: " + file);
  const bytes = readFileSync(new URL(file, dir));
  let icon;
  if (file.endsWith(".svg")) {
    const asset = parser.parseFromString(bytes.toString(), "image/svg+xml");
    icon = doc.importNode(asset.documentElement, true);
    if (file.endsWith("/lean.svg")) icon.setAttribute("class", "lean");
  } else {
    const mime = file.endsWith(".webp") ? "image/webp" : "image/jpeg";
    icon = doc.createElementNS(ns, "image");
    icon.setAttribute(
      "href",
      `data:${mime};base64,${bytes.toString("base64")}`,
    );
    icon.setAttribute("preserveAspectRatio", "xMidYMid slice");
    icon.setAttribute("style", "clip-path:circle(50%)");
  }
  for (const [name, v] of Object.entries({ x, y, width: size, height: size }))
    icon.setAttribute(name, String(v));
  return icon;
}

function render(input) {
  // Reserve the width of each inline image while Mermaid lays out the graph.
  const assets = new Map();
  const spacer = "MMMMM";
  const source = input
    .replaceAll("<br/>", "<br/>" + spacer)
    .replace(
      /^(\s*(?:participant )?(\w+)(?: as |\[")?)<img src='([^']+)'\/>/gm,
      (_, start, id, file) => {
        assets.set(id, file);
        return start + spacer;
      },
    );
  const svg = renderMermaidSVG(source, {
    transparent: true,
    padding: 10,
    nodeSpacing: 22,
    layerSpacing: 38,
    bg: "#ffffff",
    fg: "#16283b",
    muted: "#40536a",
    border: "#b9c8d7",
    line: "#7b684b",
    accent: "#976312",
    surface: "#f5f8fa",
  });
  const doc = parser.parseFromString(svg, "image/svg+xml");
  const css = doc.getElementsByTagName("style")[0];
  css.textContent =
    css.textContent.replace(/^[ \t]*@import[^\n]+\n/gm, "") + style;
  for (const type of ["node", "actor"]) {
    for (const node of Array.from(doc.getElementsByClassName(type))) {
      const id = node.getAttribute("data-id");
      const file = assets.get(id);
      if (!file) throw Error("Missing asset for " + id);
      const box = node.getElementsByTagName("rect")[0];
      const text = node.getElementsByTagName("text")[0];
      const x = Number(box.getAttribute("x")) + 9;
      const size = type === "node" ? 36 : 28;
      const y =
        Number(box.getAttribute("y")) +
        (Number(box.getAttribute("height")) - size) / 2;
      node.appendChild(inlineArt(doc, file, x, y, size));
      text.setAttribute("text-anchor", "start");
      const spans = Array.from(text.getElementsByTagName("tspan"));
      for (const line of spans.length ? spans : [text]) {
        line.setAttribute("x", String(x + size + 10));
        line.textContent = line.textContent.replace(spacer, "");
      }
      node.setAttribute(
        "data-label",
        node.getAttribute("data-label").replaceAll(spacer, ""),
      );
      assets.delete(id);
    }
  }
  if (assets.size) throw Error("Unused assets in diagram");
  const output = new XMLSerializer().serializeToString(doc);
  if (output.includes(spacer) || output.includes("&lt;img"))
    throw Error("Unresolved image");
  return output + "\n";
}

for (const name of readdirSync(dir).filter((n) => n.endsWith(".mmd"))) {
  const svg = render(readFileSync(new URL(name, dir), "utf8"));
  writeFileSync(new URL(name.replace(/\.mmd$/, ".svg"), dir), svg);
}
