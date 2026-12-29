import { test, expect } from "@playwright/test";

async function openMarketplace(page, actor) {
  await page.goto("/#/offers");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.getByLabel("Local preview").selectOption(actor);
}

test("factory filters, sorting, detail privacy and pending account guards", async ({
  page,
}) => {
  await openMarketplace(page, "pending");
  const cards = page.getByRole("article");
  await expect(cards).toHaveCount(4);
  await page.getByLabel("Sort by").selectOption("priceHigh");
  await expect(cards.first()).toContainText("Steel sheet offcuts");
  await page
    .getByRole("combobox", { name: "City", exact: true })
    .selectOption({ label: "Alexandria" });
  await expect(cards).toHaveCount(2);
  await page
    .getByRole("combobox", { name: "Category", exact: true })
    .selectOption({ label: "Plastics" });
  await expect(cards).toHaveCount(1);
  await page.getByRole("searchbox").fill("unknown");
  await expect(page.getByText(/No matching offers/)).toBeVisible();
  await page.getByRole("searchbox").fill("PET");
  await page.getByRole("link", { name: "View details" }).click();
  await expect(page.getByText("Delta", { exact: true })).toBeVisible();
  await expect(page.locator(".listing-price")).toContainText("12");
  await expect(page.getByRole("link", { name: "Propose deal" })).toHaveCount(0);
  await page.goto("/#/app/listings/new");
  await expect(
    page.getByText(/requires an active Approved factory/),
  ).toBeVisible();
  await page.getByLabel("Local preview").selectOption("guest");
  await page.goto("/#/app/offers/pet");
  await expect(page.getByText("Delta")).toHaveCount(0);
  await expect(page.locator(".listing-price")).toHaveCount(0);
});

test("owner validates, previews, publishes, edits, pauses, resumes and deletes a listing", async ({
  page,
}) => {
  await openMarketplace(page, "seller");
  const persona = page.getByLabel("Local preview");
  await page.getByRole("link", { name: "My listings" }).click();
  await expect(
    page.getByText("Reserved", { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Completed", { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Create listing" }).click();
  await page.getByLabel("Listing title").fill("Scrap trays");
  await page.getByLabel("Material description").fill("Clean aluminum");
  await page
    .getByRole("combobox", { name: "Category", exact: true })
    .selectOption("marketplace:metals");
  await page
    .getByRole("combobox", { name: "Unit", exact: true })
    .selectOption("Piece");
  await page.getByLabel("Total quantity").fill("60");
  await page.locator('[name="min"]').fill("61");
  await page.locator('[name="price"]').fill("0");
  const publish = page.getByRole("button", { name: "Publish listing" });
  await publish.click();
  await expect(page.locator("input:invalid")).toHaveCount(1);
  await page.locator('[name="min"]').fill("5");
  await page.getByLabel(/Optional photo/).setInputFiles({
    name: "sample.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64",
    ),
  });
  await expect(page.getByAltText("Listing photo preview")).toBeVisible();
  await publish.click();
  const card = page.getByRole("article").filter({ hasText: "Scrap trays" });
  await card.getByRole("link", { name: "Edit listing" }).click();
  const editUrl = page.url();
  await page.getByRole("button", { name: "Remove photo" }).click();
  await page.locator('[name="price"]').fill("25");
  await page.getByRole("button", { name: "Save offer details" }).click();
  await expect(card).toContainText("25");
  await card.getByRole("button", { name: "Pause" }).click();
  await persona.selectOption("buyer");
  await expect(page.getByText("Clear PET flakes")).toBeVisible();
  await expect(card).toHaveCount(0);
  await page.goto(editUrl);
  await expect(page.getByLabel("Listing title")).toHaveCount(0);
  await persona.selectOption("seller");
  await page.getByRole("link", { name: "My listings" }).click();
  await card.getByRole("button", { name: "Resume" }).click();
  await persona.selectOption("buyer");
  await card.getByRole("link", { name: "View details" }).click();
  await expect(page.getByText("Clean aluminum")).toBeVisible();
  await persona.selectOption("seller");
  await page.getByRole("link", { name: "My listings" }).click();
  await card.getByRole("button", { name: "Delete listing" }).click();
  await card.getByRole("button", { name: "Confirm deletion" }).click();
  await expect(card).toHaveCount(0);
});

test("Arabic mobile listing status filter and reservation guard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/offers");
  await page.locator(".preview select").selectOption("buyer");
  await page
    .getByRole("article")
    .filter({ hasText: "PET" })
    .getByRole("link", { name: "اقتراح صفقة" })
    .click();
  await page.locator("form button").click();
  await page.locator(".preview select").selectOption("seller");
  await page.locator("button.menu").click();
  await page.getByRole("link", { name: "عروضي" }).click();
  await expect(page.getByText(/يتعذر تعديل العرض/)).toBeVisible();
  await page.getByLabel("الحالة").selectOption("Reserved");
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "تعديل العرض" })).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
