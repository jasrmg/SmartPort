async function login(page, email, password, urlPattern) {
  await page.goto("/");
  await page.locator("#login-email").fill(email);
  await page.locator("#login-password").fill(password);
  await page.locator("#login button[type='submit']").click();
  await page.waitForURL(urlPattern, { timeout: 20_000 });
}

function loginAsAdmin(page) {
  return login(
    page,
    process.env.E2E_ADMIN_EMAIL,
    process.env.E2E_ADMIN_PASSWORD,
    "**/admin-dashboard/**"
  );
}

function missingEnv(names) {
  return names.some((name) => !process.env[name]);
}

module.exports = { login, loginAsAdmin, missingEnv };
