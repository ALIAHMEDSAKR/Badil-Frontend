import { test, expect } from "@playwright/test";

test("registration stays account-only and onboarding accepts manual coordinates", async ({
  page,
}) => {
  await page.goto("/#/register");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.getByLabel("Latitude")).toHaveCount(0);
  await page.getByLabel("Email", { exact: true }).fill("demo@example.test");
  await page.getByLabel("Username").fill("badil");
  await page.getByLabel("Password").fill("local-preview");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Simulate confirmation" }).click();
  for (const [label, value] of Object.entries({
    "Factory name": "Delta",
    Sector: "Materials",
    Address: "Industrial district",
    City: "Cairo",
    Latitude: "30",
    Longitude: "31",
  })) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Profile saved locally")).toBeVisible();
  await page.goto("/#/admin/inbox");
  await expect(
    page.getByText("Access is restricted to authorized administrators."),
  ).toBeVisible();
});

test("offline chat preserves draft and sends once after retry", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.getByLabel("Local preview").selectOption("buyer");
  await page.getByRole("link", { name: "Listing chat" }).click();
  await page.getByLabel("Your message").fill("Is this material available?");
  await context.setOffline(true);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.getByLabel("Your message")).toHaveValue(
    "Is this material available?",
  );
  await context.setOffline(false);
  await page.locator("form").getByRole("button", { name: "Retry" }).click();
  await expect(
    page.getByText("Is this material available?", { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Your message")).toHaveValue("");
});

test("mobile direction, chooser persistence and private guest projection", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByText("Delta", { exact: false })).toHaveCount(0);
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Industrial materials marketplace" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  const drawer = page.getByRole("dialog");
  await expect(drawer).toBeVisible();
  await drawer.getByRole("button", { name: "العربية" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("proposal uses hash navigation and acceptance reserves once", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.getByLabel("Local preview").selectOption("buyer");
  await page.getByRole("link", { name: "Propose deal" }).click();
  await page.getByLabel("Requested quantity").fill("300");
  await page.getByRole("button", { name: "Send proposal" }).click();
  await expect(page).toHaveURL(/#\/app\/deals$/);
  await expect(page.getByText("Proposed", { exact: true })).toBeVisible();
  await page.getByLabel("Local preview").selectOption("seller");
  await page.getByRole("link", { name: "Deal", exact: true }).first().click();
  await page.getByRole("button", { name: "Accept and reserve" }).click();
  await expect(page.getByText("Accepted", { exact: true })).toBeVisible();
  await page
    .getByRole("link", { name: "Marketplace", exact: true })
    .first()
    .click();
  await expect(page.getByText(/Alexandria.*700/)).toBeVisible();
});
