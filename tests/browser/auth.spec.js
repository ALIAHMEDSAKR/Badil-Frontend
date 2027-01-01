import { test, expect } from "@playwright/test";

const email = "factory@example.test";
const password = "preview-password";

async function credentials(page, value) {
  await page.getByLabel("Email", { exact: true }).fill(email.toUpperCase());
  await page.getByLabel("Password", { exact: true }).fill(value);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
}

test("login requires confirmation, preserves pending review and accepts only the new password after reset", async ({
  page,
}) => {
  await page.goto("/#/register");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Username").fill("Nile");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page).toHaveURL(/#\/confirm$/);
  await page.getByRole("link", { name: "Log in", exact: true }).click();
  await page.getByLabel("Email", { exact: true }).fill("bad-email");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.locator("input:invalid")).toHaveCount(2);
  await credentials(page, "incorrect");
  await expect(page.getByRole("alert")).toContainText("incorrect");
  await credentials(page, password);
  await expect(page).toHaveURL(/#\/confirm$/);
  await page.getByRole("button", { name: "Simulate confirmation" }).click();
  for (const [name, value] of Object.entries({
    "Factory name": "Nile",
    Sector: "Plastics",
    Address: "Industrial area",
    City: "Cairo",
    Latitude: "30",
    Longitude: "31",
  }))
    await page.getByLabel(name, { exact: true }).fill(value);
  await page.getByRole("button", { name: "Save profile" }).click();
  await page.getByLabel("Commercial register").fill("001");
  await page.getByLabel("Tax ID").fill("123");
  const file = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Choose document" }).click();
  await (
    await file
  ).setFiles({
    name: "preview.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("mock"),
  });
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByText("Pending review")).toBeVisible();
  await page.getByRole("button", { name: "Log out" }).click();
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByRole("button", { name: "Request reset link" }).click();
  await expect(
    page.getByRole("heading", { name: "Check your email" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Open simulated reset link" }).click();
  const next = page.getByLabel("New password", { exact: true });
  const repeat = page.getByLabel("Confirm new password");
  const reset = page.getByRole("button", { name: "Reset password" });
  await next.fill("short");
  await repeat.fill("short");
  await reset.click();
  await expect(page.locator("input:invalid")).toHaveCount(1);
  await next.fill("new-password");
  await reset.click();
  await expect(page.getByRole("alert")).toContainText("do not match");
  await repeat.fill("new-password");
  await reset.click();
  await expect(
    page.getByRole("heading", { name: "Password changed" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to login" }).click();
  await credentials(page, password);
  await expect(page.getByRole("alert")).toContainText("incorrect");
  await credentials(page, "new-password");
  await expect(page).toHaveURL(/#\/app\/profile$/);
  await expect(page.getByText("Pending review")).toBeVisible();
  await expect(page.getByLabel("Factory name")).toHaveValue("Nile");
  await expect(page.getByRole("link", { name: "Propose deal" })).toHaveCount(0);
});

test("Arabic Google preview supports cancellation and returns to the same factory", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/login");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const google = page.getByRole("button", { name: "المتابعة باستخدام Google" });
  await google.click();
  await page.getByRole("button", { name: "إلغاء" }).click();
  await google.click();
  const account = page.getByRole("button", { name: "google@example.test" });
  await account.click();
  await expect(page.getByLabel("اسم المصنع")).toHaveValue("");
  for (const [name, value] of Object.entries({
    "اسم المصنع": "النيل",
    القطاع: "ورق",
    العنوان: "المنطقة الصناعية",
    المدينة: "القاهرة",
    "خط العرض": "30",
    "خط الطول": "31",
  }))
    await page.getByLabel(name).fill(value);
  await page.getByRole("button", { name: "حفظ الملف" }).click();
  await expect(page.getByLabel("السجل التجاري")).toBeVisible();
  await page.locator("button.menu").click();
  await page.getByRole("button", { name: "تسجيل الخروج" }).click();
  await google.click();
  await account.click();
  await expect(page.getByLabel("اسم المصنع")).toHaveValue("النيل");
});
