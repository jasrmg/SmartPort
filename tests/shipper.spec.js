const { test, expect } = require("@playwright/test");
const { login, missingEnv } = require("./helpers/login");

test.describe("shipper", () => {
  test.beforeEach(() => {
    test.skip(
      missingEnv(["E2E_SHIPPER_EMAIL", "E2E_SHIPPER_PASSWORD"]),
      "Set E2E_SHIPPER_EMAIL and E2E_SHIPPER_PASSWORD."
    );
  });

  test("shipper login lands on the shipper dashboard", async ({ page }) => {
    await login(
      page,
      process.env.E2E_SHIPPER_EMAIL,
      process.env.E2E_SHIPPER_PASSWORD,
      "**/shipper-dashboard/**"
    );

    await expect(page).toHaveTitle(/Shipper Dashboard/);
  });

  test("shipper map loads a street tile", async ({ page }) => {
    const tileResponse = page.waitForResponse(
      (response) =>
        response.url().includes("arcgisonline.com") && response.status() === 200
    );

    await login(
      page,
      process.env.E2E_SHIPPER_EMAIL,
      process.env.E2E_SHIPPER_PASSWORD,
      "**/shipper-dashboard/**"
    );
    await page.locator("a.nav-sub-link", { hasText: "Map" }).click();

    expect((await tileResponse).ok()).toBeTruthy();
    await expect(page.locator("#vessel-map")).toBeVisible();
  });

  test("shipper cannot open the admin dashboard", async ({ page }) => {
    await login(
      page,
      process.env.E2E_SHIPPER_EMAIL,
      process.env.E2E_SHIPPER_PASSWORD,
      "**/shipper-dashboard/**"
    );
    await page.goto("/admin-dashboard/");

    await expect(page.getByText("Access Forbidden")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "SmartPort Management Dashboard" })
    ).toHaveCount(0);
  });

  test("invalid shipment stays on the form", async ({ page }) => {
    await login(
      page,
      process.env.E2E_SHIPPER_EMAIL,
      process.env.E2E_SHIPPER_PASSWORD,
      "**/shipper-dashboard/**"
    );
    await page.goto("/submit-shipment-view/");
    await page.locator("#containerNumber").fill("NOT-A-CONTAINER");
    await page.locator("#submitShipmentForm button[type='submit']").click();

    await expect(page.locator("#toast-container")).toBeVisible();
    await expect(page).toHaveURL(/submit-shipment-view/);
  });
});
