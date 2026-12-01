const { test, expect } = require("@playwright/test");
const { loginAsAdmin, missingEnv } = require("./helpers/login");

test.describe("admin", () => {
  test.beforeEach(() => {
    test.skip(
      missingEnv(["E2E_ADMIN_EMAIL", "E2E_ADMIN_PASSWORD"]),
      "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD."
    );
  });

  test("admin can sign in and see the dashboard", async ({ page }) => {
    await loginAsAdmin(page);

    await expect(
      page.getByRole("heading", { name: "SmartPort Management Dashboard" })
    ).toBeVisible();
    await expect(page.getByText("Active Vessels").first()).toBeVisible();
  });

  test("dashboard map loads a street tile", async ({ page }) => {
    const tileResponse = page.waitForResponse(
      (response) =>
        response.url().includes("arcgisonline.com") && response.status() === 200
    );

    await loginAsAdmin(page);
    await page.locator("a.nav-sub-link", { hasText: "Map" }).click();

    expect((await tileResponse).ok()).toBeTruthy();
    await expect(page.locator("#vessel-map")).toBeVisible();
  });

  test("admin can open vessels, manifests, and the incident feed", async ({
    page,
  }) => {
    await loginAsAdmin(page);

    await page.locator("a.nav-link", { hasText: "Vessels" }).click();
    await expect(page).toHaveURL(/all-vessels/);
    await expect(
      page.getByRole("heading", { name: "Vessel Management" })
    ).toBeVisible();

    await page.locator("a.nav-link", { hasText: "Manifests" }).click();
    await expect(page).toHaveURL(/manifest/);

    await page.locator("a.nav-link", { hasText: "Incident Feed" }).click();
    await expect(page).toHaveURL(/incident-report-feed/);
  });

  test("vessel list has a seeded row", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/all-vessels/");

    await expect(page.locator("#vesselsTable tbody tr").first()).toBeVisible();
  });

  test("assign route rejects an empty form", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/assign-route/");
    await page.locator("#assignRouteBtn").click();

    await expect(page.locator("#toast-container")).toContainText(
      "Please fill out all fields"
    );
  });

  test("assign route rejects a departure in the past", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/assign-route/");

    await expect(page.locator("#vesselSelect option")).not.toHaveCount(1);
    await page.locator("#vesselSelect").selectOption({ index: 1 });
    await expect(page.locator("#originSelect option")).not.toHaveCount(1);

    const departure = new Date(Date.now() - 60 * 60 * 1000);
    const eta = new Date(Date.now() + 60 * 60 * 1000);
    const stamp = (date) => {
      const pad = (value) => String(value).padStart(2, "0");
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    };

    await page.locator("#departurePicker").fill(stamp(departure));
    await page.locator("#etaPicker").fill(stamp(eta));
    await page.locator("#originSelect").selectOption({ index: 1 });
    await page.locator("#destinationSelect").selectOption({ index: 2 });
    await page.locator("#assignRouteBtn").click();

    await expect(page.locator("#toast-container")).toContainText(
      "Departure must be in the future."
    );
  });

  test("manage voyage opens a status control for a seeded voyage", async ({
    page,
  }) => {
    await loginAsAdmin(page);
    await page.goto("/manage-voyage/");

    await expect(
      page.getByRole("heading", { name: "Voyage Management" })
    ).toBeVisible();
    const statusCell = page.locator(".status-column").first();
    await expect(statusCell).toBeVisible();
    await statusCell.click();
    await expect(statusCell.locator("select.status-dropdown")).toBeVisible();
  });

  test("manifest reject requires a note", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/manifest/");

    await page.locator(".voyage-card").first().click();
    const rejectButton = page.locator(".reject-btn").first();
    await expect(rejectButton).toBeVisible();
    await rejectButton.click();
    await page.locator("#rejectForm").evaluate((form) => form.requestSubmit());

    await expect(page.locator("#toast-container")).toContainText(
      "Please enter a rejection reason."
    );
  });
});
