import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("buttons use readable contrast colors", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  assert.match(css, /\.primary-button,\.time-actions button\{background:linear-gradient\(180deg,#e0c58d,#c9a45a\);color:#1a140c/);
  assert.match(css, /\.listing button,\.button-list button,\.action-card button,\.secondary-button\{[^}]*color:#efe8dc/);
  assert.match(css, /\.choice-grid button,\.two-col button,\.child-board button\{[^}]*color:#efe8dc/);
});
