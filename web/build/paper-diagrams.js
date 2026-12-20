import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { DOMParser, XMLSerializer } from "@xmldom/xmldom";
import { renderMermaidSVG } from "beautiful-mermaid";
import { flows } from "../src/paper-flows.js";

function mermaidSource({ nodes, edges }) {
  const lines = ["flowchart TD"];
  nodes.forEach(([, service, action], i) => {
    // Mermaid measures the padding before SVG collapses it. Reserve an icon
    // column plus the longer of the service and action labels.
    const width = Math.max(37, 24 + Math.ceil(action.length * 1.45));
    lines.push(`  N${i}["${service.padEnd(width)}<br/>${action}"]`);
  });
  for (const [a, b, label] of edges) {
    lines.push(`  N${a} -->${label ? "|" + label + "|" : ""} N${b}`);
  }
  return lines.join("\n");
}

function diagram(flow) {
  const markup = renderMermaidSVG(mermaidSource(flow), {
    transparent: true,
    bg: "#22252e",
    fg: "#fff9ec",
    surface: "#252933",
    border: "#4d5262",
    muted: "#ffdf86",
    line: "#d3b870",
    accent: "#ffdf86",
    padding: 4,
    nodeSpacing: 18,
    layerSpacing: 28,
  });
  const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
  const svg = doc.documentElement;
  const style = doc.getElementsByTagName("style")[0];
  style.textContent =
    style.textContent.replace(/@import[^\n]+/g, "") +
    `
    text {font-family:system-ui,sans-serif}
    .node text {font-weight:600}
    .node tspan + tspan {fill:#d8deea; font-weight:400}
    .edge {stroke-width:1.5}
    .edge-label text {font-weight:600}
    .node rect {rx:5px;ry:5px}
  `;
  for (const group of Array.from(doc.getElementsByClassName("edge-label"))) {
    const box = group.getElementsByTagName("rect")[0];
    box.setAttribute("x", +box.getAttribute("x") - 5);
    box.setAttribute("width", +box.getAttribute("width") + 10);
  }
  const nodes = Array.from(doc.getElementsByClassName("node"));
  if (nodes.length !== flow.nodes.length)
    throw Error("Missing service in rendered Mermaid diagram");
  for (const node of nodes) {
    const [asset, service, action] =
      flow.nodes[Number(node.getAttribute("data-id").slice(1))];
    const path = asset.startsWith("/")
      ? asset
      : "/assets/aws/" + asset + ".svg";
    const file = readFileSync(new URL("../public" + path, import.meta.url));
    const type = path.endsWith(".webp") ? "image/webp" : "image/svg+xml";
    const rect = node.getElementsByTagName("rect")[0];
    const left = Number(rect.getAttribute("x"));
    const top = Number(rect.getAttribute("y"));
    const image = doc.createElementNS(svg.namespaceURI, "image");
    image.setAttribute(
      "href",
      `data:${type};base64,${file.toString("base64")}`,
    );
    image.setAttribute("x", left + 9);
    image.setAttribute("y", top + 9);
    image.setAttribute("width", 36);
    image.setAttribute("height", 36);
    if (path.endsWith("lean.svg"))
      image.setAttribute("style", "filter:brightness(1.8) saturate(.7)");
    node.appendChild(image);
    node.setAttribute("data-label", service + " · " + action);
    const text = node.getElementsByTagName("text")[0];
    text.setAttribute("text-anchor", "start");
    for (const span of Array.from(text.getElementsByTagName("tspan"))) {
      span.setAttribute("x", left + 54);
      span.textContent = span.textContent.trim();
    }
  }
  const source = new XMLSerializer().serializeToString(doc);
  return {
    source,
    width: Math.ceil(+svg.getAttribute("width")),
    height: Math.ceil(+svg.getAttribute("height")),
  };
}

// Emit standalone, cacheable SVG files. No Mermaid runtime, layout library,
// external fonts or network image requests are needed in the visitor's browser.
export function paperDiagrams() {
  const files = new Map();
  const manifest = {};
  for (const [id, flow] of Object.entries(flows)) {
    const { source, width, height } = diagram(flow);
    const hash = createHash("sha256").update(source).digest("hex").slice(0, 10);
    const path = `assets/logic/${id}-${hash}.svg`;
    files.set(path, source);
    manifest[id] = { src: "/" + path, width, height, alt: flow.label };
  }
  return {
    name: "paper-diagrams",
    config: () => ({ define: { __PAPER_FLOWS__: JSON.stringify(manifest) } }),
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const svg = files.get(request.url.slice(1));
        if (!svg) return next();
        response.setHeader("Content-Type", "image/svg+xml");
        response.end(svg);
      });
    },
    generateBundle() {
      for (const [fileName, source] of files)
        this.emitFile({ type: "asset", fileName, source });
    },
  };
}
