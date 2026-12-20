import test from "node:test";
import assert from "node:assert/strict";
import { DOMParser } from "@xmldom/xmldom";
import { paperDiagrams } from "../build/paper-diagrams.js";
import { flows } from "../src/paper-flows.js";

test("each research diagram includes all its assets, arrows and accessible text", () => {
  const plugin = paperDiagrams();
  const manifest = JSON.parse(plugin.config().define.__PAPER_FLOWS__);
  const files = new Map();
  plugin.generateBundle.call({
    emitFile({ fileName, source }) {
      files.set("/" + fileName, source);
    },
  });
  assert.equal(files.size, 5);
  for (const [id, { nodes, edges, label }] of Object.entries(flows)) {
    const { src, alt, width, height } = manifest[id];
    const markup = files.get(src);
    assert.equal(alt, label);
    assert.ok(width > 0 && height > 0);
    assert.doesNotMatch(markup, /@import|<script|href="https?:/);
    const xml = new DOMParser().parseFromString(markup, "image/svg+xml");
    const icons = Array.from(xml.getElementsByTagName("image"));
    assert.equal(icons.length, nodes.length);
    const assets = icons.map((icon) => icon.getAttribute("href"));
    for (const asset of assets)
      assert.match(asset, /^data:image\/(?:svg\+xml|webp);base64,/);
    if (id === "vgd")
      assert.equal(
        new Set(assets).size,
        nodes.length,
        "Each checker diagram node should have a distinct icon",
      );
    const routes = Array.from(xml.getElementsByClassName("edge")).map((el) => [
      el.getAttribute("data-from"),
      el.getAttribute("data-to"),
    ]);
    for (const [a, b] of edges)
      assert.ok(
        routes.some(([from, to]) => from === "N" + a && to === "N" + b),
      );
  }
});
