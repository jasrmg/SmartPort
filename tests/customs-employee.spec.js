const { test, expect } = require("@playwright/test");
const { login, missingEnv } = require("./helpers/login");

test.describe("customs", () => {
  test.beforeEach(() => {
    test.skip(
      missingEnv(["E2E_CUSTOMS_EMAIL", "E2E_CUSTOMS_PASSWORD"]),
      "Set E2E_CUSTOMS_EMAIL and E2E_CUSTOMS_PASSWORD."
    );
  });

  test("customs login lands on the customs dashboard", async ({ page }) => {
    await login(
      page,
      process.env.E2E_CUSTOMS_EMAIL,
      process.env.E2E_CUSTOMS_PASSWORD,
      "**/customs/dashboard/**"
    );

    await expect(
      page.getByRole("heading", { name: "Customs Dashboard" })
    ).toBeVisible();
  });

  test("customs can open the review list", async ({ page }) => {
    await login(
      page,
      process.env.E2E_CUSTOMS_EMAIL,
      process.env.E2E_CUSTOMS_PASSWORD,
      "**/customs/dashboard/**"
    );
    await page.locator("a.nav-link", { hasText: "Submanifest Review" }).click();

    await expect(page).toHaveURL(/customs\/submanifest-review/);
  });

  test("customs reject requires a note when a row is waiting", async ({
    page,
  }) => {
    await login(
      page,
      process.env.E2E_CUSTOMS_EMAIL,
      process.env.E2E_CUSTOMS_PASSWORD,
      "**/customs/dashboard/**"
    );
    await page.goto("/customs/submanifest-review/");

    const rejectButton = page.locator(".btn-icon.reject").first();
    await expect(rejectButton).toBeVisible();
    await rejectButton.click();
    await page.locator("#rejectForm").evaluate((form) => form.requestSubmit());

    await expect(page.locator("#toast-container")).toBeVisible();
  });
});

test.describe("employee", () => {
  test.beforeEach(() => {
    test.skip(
      missingEnv(["E2E_EMPLOYEE_EMAIL", "E2E_EMPLOYEE_PASSWORD"]),
      "Set E2E_EMPLOYEE_EMAIL and E2E_EMPLOYEE_PASSWORD."
    );
  });

  test("employee login lands on the incident feed", async ({ page }) => {
    await login(
      page,
      process.env.E2E_EMPLOYEE_EMAIL,
      process.env.E2E_EMPLOYEE_PASSWORD,
      "**/employee/incident-feed/**"
    );

    await expect(page).toHaveTitle(/Employee Incident Feed/);
  });

  test("employee cannot open the admin dashboard", async ({ page }) => {
    await login(
      page,
      process.env.E2E_EMPLOYEE_EMAIL,
      process.env.E2E_EMPLOYEE_PASSWORD,
      "**/employee/incident-feed/**"
    );
    await page.goto("/admin-dashboard/");

    await expect(page.getByText("Access Forbidden")).toBeVisible();
  });
});
