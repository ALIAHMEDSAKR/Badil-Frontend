import { test, expect } from "@playwright/test";

test("showcase keeps offers anonymous and opens public routes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/");
  const main = page.getByRole("main");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(main.getByRole("heading", { level: 1 })).toHaveCSS(
    "font-size",
    "28px",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "English" }).click();
  await page.getByRole("button", { name: "Menu" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await expect(main.getByRole("heading", { level: 1 })).toHaveCSS(
    "font-size",
    "40px",
  );
  await expect(main.getByRole("article")).toHaveCount(3);
  await expect(main).not.toContainText(/Delta|Nile|EGP|Copper|Cotton|pallets/i);
  await expect(main.getByRole("article").getByRole("link")).toHaveCount(0);
  for (const [name, path] of [
    ["Login", "/login"],
    ["Register", "/register"],
    ["Continue with Google", "/login?google"],
  ]) {
    await main.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL("/#" + path);
    await expect(
      main.locator(path.includes("?") ? "article" : "form"),
    ).toBeVisible();
    await page.goBack();
  }
  await main.getByRole("link", { name: "Plastics" }).click();
  await expect(main.getByRole("article")).toHaveCount(1);
  await expect(main.getByRole("article")).toContainText("Clear PET flakes");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(main.getByRole("article")).toHaveCount(4);
  await page.getByRole("link", { name: "Badil", exact: true }).click();
  await main.getByRole("link", { name: "Browse as Guest" }).click();
  await expect(page).toHaveURL("/#/offers");
  await expect(main.getByRole("article")).toHaveCount(4);
  await expect(main).not.toContainText(/Delta|Nile|EGP/i);
  await expect(main.locator(".listing-price")).toHaveCount(0);
});

test("guest can register from empty results and cannot skip registration", async ({
  page,
}) => {
  await page.goto("/#/offers");
  await page.getByRole("button", { name: "English", exact: true }).click();
  const search = page.getByRole("searchbox");
  await search.fill("Alexandria");
  await expect(page.getByText("Clear PET flakes")).toBeVisible();
  await search.fill("missing material");
  await expect(page.getByText(/No matching offers/)).toBeVisible();
  await page.getByRole("link", { name: "Register account" }).click();
  await expect(page.getByLabel("Username")).toBeVisible();
  await page.goto("/#/confirm");
  await expect(page).toHaveURL(/#\/register$/);
  await expect(page.getByText("Simulate confirmation")).toHaveCount(0);
});

test("Arabic onboarding preserves input after invalid coordinates", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/register");
  await page.getByLabel("البريد الإلكتروني").fill("arabic@example.test");
  await page.getByLabel("اسم المستخدم").fill("مصنع");
  await page.getByLabel("كلمة المرور").fill("local-preview");
  await page.getByRole("button", { name: "متابعة" }).click();
  await page.getByRole("button", { name: "محاكاة التأكيد" }).click();
  await page.getByLabel("اسم المصنع").fill("مصنع النيل");
  await page.getByLabel("القطاع").fill("البلاستيك");
  await page.getByLabel("العنوان").fill("المنطقة الصناعية");
  await page.getByLabel("المدينة").fill("القاهرة");
  await page.getByLabel("خط العرض").fill("91");
  await page.getByLabel("خط الطول").fill("31");
  const save = page.getByRole("button", { name: "حفظ الملف" });
  await save.click();
  await expect(page.getByLabel("السجل التجاري")).toHaveCount(0);
  await page.getByLabel("خط العرض").fill("30.1");
  await save.click();
  await expect(page.getByLabel("السجل التجاري")).toBeVisible();
  await expect(page.getByLabel("اسم المصنع")).toHaveValue("مصنع النيل");
});

test("account registration, onboarding, rejection, resubmission and approval", async ({
  page,
}) => {
  await page.goto("/#/register");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.getByLabel("Latitude")).toHaveCount(0);
  await page.getByLabel("Email", { exact: true }).fill("demo@example.test");
  await page.getByLabel("Username").fill("badil");
  await page.getByLabel("Password").fill("local-preview");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByText("demo@example.test")).toBeVisible();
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
  await expect(page.getByText("Not submitted")).toBeVisible();
  const persona = page.getByLabel("Local preview");
  const submit = page.getByRole("button", { name: "Submit for review" });
  async function submitDocument(name) {
    await expect(submit).toBeDisabled();
    const chooser = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: "Choose document" }).click();
    await (
      await chooser
    ).setFiles({
      name,
      mimeType: "application/pdf",
      buffer: Buffer.from("mock"),
    });
    await submit.click();
    await expect(page.getByText("Pending review")).toBeVisible();
  }
  await page.getByLabel("Commercial register").fill("00123");
  await page.getByLabel("Tax ID").fill("456");
  await submitDocument("first.pdf");
  await page.goto("/#/app/propose");
  await expect(
    page.getByText(/requires an active Approved factory/),
  ).toBeVisible();
  await persona.selectOption("buyer");
  await page.goto("/#/app/profile");
  await expect(page.getByLabel("Factory name")).toHaveValue("");
  await persona.selectOption("admin");
  await page.getByRole("button", { name: /Verification submitted/ }).click();
  await expect(page.getByText("00123", { exact: true })).toBeVisible();
  await expect(page.getByText("first.pdf")).toBeVisible();
  const reject = page.getByRole("button", { name: "Reject submission" });
  await expect(reject).toBeDisabled();
  await page.getByLabel("Reason for rejection").fill("Correct tax number");
  await reject.click();
  await persona.selectOption({ label: "badil" });
  await page.goto("/#/app/profile");
  await expect(page.getByText(/Correct tax number/)).toBeVisible();
  await expect(page.getByLabel("Commercial register")).toHaveValue("00123");
  await page.getByLabel("Tax ID").fill("789");
  await submitDocument("second.pdf");
  await expect(page.getByText(/Correct tax number/)).toHaveCount(0);
  await persona.selectOption("admin");
  await page.goto("/#/admin/moderation");
  await expect(page.getByText("789", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Reason for rejection")).toHaveValue("");
  await page.getByRole("button", { name: "Approve verification" }).click();
  await persona.selectOption({ label: "badil" });
  await expect(
    page
      .getByRole("article")
      .filter({ hasText: "Clear PET flakes" })
      .getByRole("link", { name: "Propose deal" }),
  ).toBeVisible();
  await page.goto("/#/app/profile");
  await expect(page.getByText("Approved", { exact: true })).toBeVisible();
  await page.goto("/#/admin/inbox");
  await expect(
    page.getByText("Access is restricted to authorized administrators."),
  ).toBeVisible();
});

test("offline chat preserves draft and sends once after retry", async ({
  page,
  context,
}) => {
  await page.goto("/#/offers");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.getByLabel("Local preview").selectOption("buyer");
  await page
    .getByRole("article")
    .filter({ hasText: "Clear PET flakes" })
    .getByRole("link", { name: "Listing chat" })
    .click();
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
  await page.goto("/#/offers");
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
  await page.goto("/#/offers");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.getByLabel("Local preview").selectOption("buyer");
  await page
    .getByRole("article")
    .filter({ hasText: "Clear PET flakes" })
    .getByRole("link", { name: "Propose deal" })
    .click();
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
