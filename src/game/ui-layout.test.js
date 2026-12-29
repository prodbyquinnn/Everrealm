import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../App.jsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");

test("overview status cards use the declared four-column grid", () => {
  assert.match(app, /className="stat-grid"/);
  assert.doesNotMatch(app, /className="stats-grid"/);
  assert.match(css, /\.stat-grid\{[^}]*grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
});

test("mobile layout keeps status cards readable and reachable", () => {
  assert.match(css, /@media\(max-width:900px\)[\s\S]*?\.stat-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css, /safe-area-inset-bottom/);
  assert.match(css, /min-height:44px/);
  assert.match(app, /mobile-sheet/);
});

test("screen content prevents narrow viewport overflow", () => {
  assert.match(css, /body\{overflow-x:hidden/);
  assert.match(css, /width:min\(100%,1480px\)/);
});

test("account forms and secondary screens have explicit visual treatments", () => {
  assert.match(css, /\.account-intro\{/);
  assert.match(css, /\.panel input,\.panel select,\.panel textarea\{/);
  assert.match(css, /\.skill-row\{/);
  assert.match(css, /\.chronicle-list\{/);
  assert.match(css, /\.map-rivers\{/);
});
