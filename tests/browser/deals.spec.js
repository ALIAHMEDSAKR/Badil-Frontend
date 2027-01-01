import { test, expect } from "@playwright/test";
test("participants share messages, keep private drafts and negotiate in chat", async ({
  page,
}) => {
  await page.goto("/#/offers");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("English");
  const persona = page.getByLabel("Local preview");
  const open = async (actor) => {
    await persona.selectOption(actor);
    await page
      .getByRole("link", { name: "Chats", exact: true })
      .first()
      .click();
    await page.getByRole("link", { name: /Clear PET flakes/ }).click();
  };
  await persona.selectOption("buyer");
  await page.locator('a[href="#/app/chat/pet"]').click();
  const input = page.getByLabel("Your message");
  await input.fill("Can you supply 300?");
  await click("Send");
  await input.fill("private");
  await page.getByRole("link", { name: "Propose deal" }).click();
  await click("Send proposal");
  await open("seller");
  await expect(input).toHaveValue("");
  await expect(page.getByText("Can you supply 300?")).toBeVisible();
  await input.fill("Yes");
  await click("Send");
  await click("Counter-offer");
  await page.getByLabel("Requested quantity").fill("300");
  await click("Send counter-offer");
  await open("buyer");
  await expect(input).toHaveValue("private");
  await expect(page.getByText("Yes", { exact: true })).toBeVisible();
  await click("Confirm terms");
  await open("seller");
  await click("Accept and reserve");
  await page.getByRole("link", { name: "My deals", exact: true }).click();
  await click("Reserved (1)");
  await click("Cancel deal");
  await click("Cancelled (1)");
  await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
});
test("completed reservation remains in history alongside a new proposal", async ({
  page,
}) => {
  await page.goto("/#/offers");
  await page.getByRole("button", { name: "English", exact: true }).click();
  const persona = page.getByLabel("Local preview");
  const act = async (actor, name) => {
    await persona.selectOption(actor);
    await page.goto("/#/app/deals");
    await page.getByRole("button", { name, exact: true }).click();
  };
  async function propose() {
    await persona.selectOption("buyer");
    await page.locator('a[href="#/app/propose/pet"]').click();
    await page.getByRole("button", { name: "Send proposal" }).click();
  }
  await propose();
  await act("seller", "Accept and reserve");
  await act("buyer", "Simulate deposit");
  await act("seller", "Confirm shipment");
  await act("buyer", "Confirm delivery");
  await page.getByRole("button", { name: "Accept inspection" }).click();
  await expect(page.getByText("Completed", { exact: true })).toBeVisible();
  await page.goto("/#/offers");
  await propose();
  await expect(page.getByRole("article")).toHaveCount(2);
  await page.getByRole("button", { name: "Completed (1)" }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByText("Completed", { exact: true })).toBeVisible();
});
test("Arabic mobile seller rejects a proposal", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#/offers");
  const persona = page.locator("select").first();
  await persona.selectOption("buyer");
  await page.locator('a[href="#/app/propose/pet"]').click();
  await page.getByRole("button", { name: "إرسال الاقتراح" }).click();
  await persona.selectOption("seller");
  await page.goto("/#/app/deals");
  await page.getByRole("button", { name: "رفض المقترح" }).click();
  await expect(page.getByText("ملغاة", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
