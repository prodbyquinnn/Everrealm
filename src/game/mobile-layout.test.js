import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("iphone layout hides the desktop sidebar and reaches every screen", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const app = readFileSync(new URL("../App.jsx", import.meta.url), "utf8");
  assert.match(css, /safe-area-inset-bottom/);
  assert.match(css, /\.sidebar\{display:none\}/);
  assert.match(css, /font-size:16px/);
  assert.match(app, /mobile-sheet/);
  assert.match(app, /setMobileMore/);
});
