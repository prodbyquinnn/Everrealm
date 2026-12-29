import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("buttons use readable contrast colors", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  assert.match(css, /\.primary-button,\.time-actions button\{background:linear-gradient\(180deg,#e0c58d,#c9a45a\);color:#1a140c/);
  assert.match(css, /\.listing button,\.button-list button,\.action-card button,\.secondary-button\{[^}]*color:#efe8dc/);
  assert.match(css, /\.choice-grid button,\.two-col button,\.child-board button\{[^}]*color:#efe8dc/);
});


test("all native controls have dark readable defaults and file chooser styling", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  assert.match(css, /:root\{color-scheme:dark\}/);
  assert.match(css, /button\{appearance:none;-webkit-appearance:none;background-color:#211e35;color:var\(--ink\);border:1px solid var\(--line\)\}/);
  assert.match(css, /input\[type="file"\]\{[^}]*background:#171b28;color:var\(--ink\)/);
  assert.match(css, /::file-selector-button\{[^}]*background:#2a2450;color:var\(--ink\)/);
  assert.match(css, /button:disabled\{background-color:#211e35;color:#b7ad9d/);
});
