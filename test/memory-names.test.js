// The memory page names a renamed project by its display name, not its slug (#9265), in a real browser.
// The browser is installed once per machine: `npx playwright-core install chromium`.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const page = fileURLToPath(new URL("../public/memory/index.html", import.meta.url));
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

test("Meet Your Code shows by name in the list, the label and the card, and no old name is left", async () => {
  assert.doesNotMatch(readFileSync(page, "utf8"), /as-?built/i);
  const tab = await browser.newPage();
  const errors = [];
  tab.on("pageerror", e => errors.push(String(e)));
  await tab.goto(pathToFileURL(page).href);
  const buttons = await tab.locator("button[data-i]").allInnerTexts();
  assert.ok(buttons.includes("Meet Your Code"), buttons.join(", "));
  assert.ok(!buttons.includes("meet-your-code"));
  assert.ok((await tab.locator(".lbl").allInnerTexts()).includes("Meet Your Code"));
  await tab.getByRole("button", { name: "Meet Your Code" }).click();
  assert.equal(await tab.locator("#cName").innerText(), "Meet Your Code");
  assert.match(await tab.locator("#cBlurb").innerText(), /flowchart/);
  assert.deepEqual(errors, []);
});
