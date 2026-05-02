import { expect, test } from "@playwright/test";

test("landing page ctas point to auth pages", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Login" })).toHaveAttribute("href", "/login");
  await page.getByRole("link", { name: "Start your first event" }).first().click();
  await expect(page).toHaveURL(/\/signup$/);
});

test("login signs in and creates a session", async ({ page }) => {
  await page.goto("/signup");
  await page.getByLabel("Full name").fill("Test Photographer");
  await page.getByLabel("Studio name").fill("Test Studio");
  await page.getByLabel("Email").fill("hello@example.com");
  await page.getByLabel("Password").fill("supersecure123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/login");
  await page.getByLabel("Email").fill("hello@example.com");
  await page.getByLabel("Password").fill("supersecure123");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect.poll(async () => page.evaluate(() => window.localStorage.getItem("proofly.mock.supabase.auth"))).not.toBeNull();
});

test("signup stores metadata and redirects home", async ({ page }) => {
  await page.goto("/signup");
  await page.getByLabel("Full name").fill("New Photographer");
  await page.getByLabel("Studio name").fill("New Studio");
  await page.getByLabel("Email").fill("new@example.com");
  await page.getByLabel("Password").fill("supersecure123");
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect.poll(async () => page.evaluate(() => window.localStorage.getItem("proofly.mock.supabase.auth"))).not.toBeNull();
});

test("forgot password routes through callback to reset password", async ({ page }) => {
  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill("reset@example.com");
  await page.getByRole("button", { name: "Send reset link" }).click();

  await expect(page.getByText("If the account exists, we sent reset instructions to that inbox.")).toBeVisible();

  await page.goto("/auth/callback?next=/reset-password&code=mock-recovery");
  await expect(page).toHaveURL(/\/reset-password$/);

  await page.getByLabel("New password").fill("newsecurepass123");
  await page.getByRole("button", { name: "Update password" }).click();

  await expect(page).toHaveURL(/\/login\?reset=success$/);
  await expect(page.getByText("Password updated. You can sign in with your new password.")).toBeVisible();
});
