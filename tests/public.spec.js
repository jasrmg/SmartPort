const { test, expect } = require("@playwright/test");

test.describe("public pages", () => {
  test("login page shows the sign-in form", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByText("Welcome Back")).toBeVisible();
    await expect(page.locator("#login-email")).toBeVisible();
    await expect(page.locator("#login-password")).toBeVisible();
    await expect(page.locator("#login button[type='submit']")).toBeVisible();
  });

  test("sign up stays on the role step until a role is chosen", async ({
    page,
  }) => {
    await page.goto("/");
    await page.locator("#show-signup").click();
    await page.locator("#next-step1").click();

    await expect(page.locator("#role-error")).toBeVisible();
    await expect(page.locator("#signup-step2")).toBeHidden();
  });

  test("sign up rejects an empty account form", async ({ page }) => {
    await page.goto("/");
    await page.locator("#show-signup").click();
    await page.locator(".user-type[data-role='shipper']").click();
    await page.locator("#next-step1").click();
    await page.locator("#next-step2").click();

    await expect(page.locator("#signup-error")).toContainText(
      "Please fill in all required fields."
    );
    await expect(page.locator("#signup-step3")).toBeHidden();
  });

  test("wrong password stays on the login page", async ({ page }) => {
    const email = process.env.E2E_ADMIN_EMAIL || "nobody@example.com";

    await page.goto("/");
    await page.locator("#login-email").fill(email);
    await page.locator("#login-password").fill("definitely-wrong-password");
    await page.locator("#login button[type='submit']").click();

    await expect(page.locator("#login-error")).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });

  test("admin dashboard is closed without a session", async ({ page }) => {
    await page.goto("/admin-dashboard/");

    await expect(
      page.getByRole("heading", { name: "SmartPort Management Dashboard" })
    ).toHaveCount(0);
  });
});
