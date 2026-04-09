import { type Page, type BrowserContext, expect } from '@playwright/test'
import path from 'path'

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com'
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'password1234'

export const ADMIN_STORAGE_STATE = path.resolve(__dirname, '../.auth/admin.json')

/**
 * Log in as admin via the UI. Waits until the home page is reached.
 */
export async function loginAsAdmin(page: Page): Promise<void> {
  await page.goto('/login')
  await page.getByLabel(/email/i).fill(ADMIN_EMAIL)
  await page.getByLabel(/password/i).fill(ADMIN_PASSWORD)
  await page.getByRole('button', { name: /sign in/i }).click()
  await page.waitForURL('/')
}

/**
 * Log out via the Navbar "Sign out" button and wait for redirect to /login.
 */
export async function logout(page: Page): Promise<void> {
  await page.getByRole('button', { name: /sign out/i }).click()
  await page.waitForURL('/login')
}

/**
 * Call the better-auth sign-in API directly to establish a session without
 * driving the UI. Useful for setting up preconditions in tests that are not
 * themselves about the login flow.
 */
export async function loginAsAdminViaAPI(context: BrowserContext): Promise<void> {
  const response = await context.request.post('http://localhost:3000/api/auth/sign-in/email', {
    data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    headers: { 'Content-Type': 'application/json' },
  })

  expect(response.ok()).toBeTruthy()
}
