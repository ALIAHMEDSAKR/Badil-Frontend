import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const namespaces = [
  "common",
  "landing",
  "auth",
  "settings",
  "marketplace",
  "deals",
  "admin",
  "errors",
];
test("both languages cover every namespace with nonempty text", () => {
  for (const name of namespaces) {
    const load = (lang) =>
      JSON.parse(
        readFileSync(
          new URL(
            "../src/locales/" + lang + "/" + name + ".json",
            import.meta.url,
          ),
        ),
      );
    const ar = load("ar"),
      en = load("en");
    assert.deepEqual(Object.keys(ar).sort(), Object.keys(en).sort());
    for (const value of [...Object.values(ar), ...Object.values(en)])
      assert.ok(value.trim() && !/^\?+$/.test(value));
  }
});
