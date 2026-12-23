import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("app imports every screen it renders", () => {
  const source = readFileSync(new URL("../App.jsx", import.meta.url), "utf8");
  for (const name of ["MonthlyScreen", "MagicScreen", "CombatScreen", "SocialScreen", "EconomyScreen", "BusinessScreen", "AccountScreen", "EducationScreen", "CareerScreen", "BirthPreview", "LifeScreen", "WorldScreen"]) {
    assert.match(source, new RegExp("import[\\s\\S]*" + name));
  }
});
