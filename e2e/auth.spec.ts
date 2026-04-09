import { test, expect } from '@playwright/test'
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  loginAsAdmin,
  loginAsAdminViaAPI,
  logout,
} from './helpers/auth'

// ---------------------------------------------------------------------------
// Login page — visual / structural
// ---------------------------------------------------------------------------

test.describe('Login page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('renders the login form with all expected elements', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Helpdesk' })).toBeVisible()
    await expect(page.getByText('Sign in to your account')).toBeVisible()
    await expect(page.getByLabel(/email/i)).toBeVisible()
    await expect(page.getByLabel(/password/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
  })

  test('email field has correct type and placeholder', async ({ page }) => {
    const emailInput = page.getByLabel(/email/i)
    await expect(emailInput).toHaveAttribute('type', 'email')
    await expect(emailInput).toHaveAttribute('placeholder', 'you@example.com')
  })

  test('password field has type password so characters are masked', async ({ page }) => {
    const passwordInput = page.getByLabel(/password/i)
    await expect(passwordInput).toHaveAttribute('type', 'password')
  })
})

// ---------------------------------------------------------------------------
// Client-side validation (Zod / React Hook Form)
// ---------------------------------------------------------------------------

test.describe('Login form validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('shows required-field errors when submitting an empty form', async ({ page }) => {
    await page.getByRole('button', { name: /sign in/i }).click()

    // Both fields are empty — expect validation messages
    await expect(page.getByText('Invalid email address')).toBeVisible()
    await expect(page.getByText('Password is required')).toBeVisible()
  })

  test('shows an invalid-email error when the email format is wrong', async ({ page }) => {
    await page.getByLabel(/email/i).fill('not-an-email')
    await page.getByLabel(/password/i).fill('somepassword')
    await page.getByRole('button', { name: /sign in/i }).click()

    await expect(page.getByText('Invalid email address')).toBeVisible()
  })

  test('shows a password error when only the email is provided', async ({ page }) => {
    await page.getByLabel(/email/i).fill('user@example.com')
    await page.getByRole('button', { name: /sign in/i }).click()

    await expect(page.getByText('Password is required')).toBeVisible()
    // Email error should NOT appear
    await expect(page.getByText('Invalid email address')).not.toBeVisible()
  })

  test('marks email input as invalid via aria-invalid when there is an error', async ({ page }) => {
    await page.getByRole('button', { name: /sign in/i }).click()

    await expect(page.getByLabel(/email/i)).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByLabel(/password/i)).toHaveAttribute('aria-invalid', 'true')
  })

  test('clears validation errors after correcting the field values', async ({ page }) => {
    // Trigger errors first
    await page.getByRole('button', { name: /sign in/i }).click()
    await expect(page.getByText('Invalid email address')).toBeVisible()

    // Correct the email field
    await page.getByLabel(/email/i).fill('valid@example.com')
    await page.getByLabel(/password/i).fill('somepassword')
    // Errors should vanish on the next validation pass (on submit or change)
    await expect(page.getByText('Invalid email address')).not.toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// Successful login
// ---------------------------------------------------------------------------

test.describe('Successful login', () => {
  test('admin can log in and is redirected to the home page', async ({ page }) => {
    await loginAsAdmin(page)

    await expect(page).toHaveURL('/')
    // Navbar with user name and sign-out button should be visible
    await expect(page.getByRole('button', { name: /sign out/i })).toBeVisible()
    await expect(page.getByText('Welcome to the Helpdesk dashboard.')).toBeVisible()
  })

  test('admin navbar shows the Users link after login', async ({ page }) => {
    await loginAsAdmin(page)

    // Only admin sees the Users link
    await expect(page.getByRole('link', { name: 'Users' })).toBeVisible()
  })

  test('button label changes to "Signing in…" while the request is in flight', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel(/email/i).fill(ADMIN_EMAIL)
    await page.getByLabel(/password/i).fill(ADMIN_PASSWORD)

    // Intercept the network call so we can observe the transient state
    await page.route('**/api/auth/sign-in/email', async (route) => {
      // Delay the response by 500 ms to give the assertion time to run
      await new Promise((r) => setTimeout(r, 500))
      await route.continue()
    })

    const button = page.getByRole('button', { name: /sign in/i })
    await button.click()

    // During the in-flight period the button should read "Signing in..."
    await expect(page.getByRole('button', { name: /signing in/i })).toBeVisible()

    // Wait until navigation confirms success
    await page.waitForURL('/')
  })
})

// ---------------------------------------------------------------------------
// Failed login — server-side errors
// ---------------------------------------------------------------------------

test.describe('Failed login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('shows a server error for an unrecognised email address', async ({ page }) => {
    await page.getByLabel(/email/i).fill('nobody@example.com')
    await page.getByLabel(/password/i).fill('wrongpassword')
    await page.getByRole('button', { name: /sign in/i }).click()

    // Server returns an error; the component renders it as a destructive paragraph
    await expect(
      page.locator('p.text-destructive').filter({ hasNotText: /invalid email address|password is required/i })
    ).toBeVisible({ timeout: 10_000 })

    // Should stay on the login page
    await expect(page).toHaveURL('/login')
  })

  test('shows a server error for a wrong password', async ({ page }) => {
    await page.getByLabel(/email/i).fill(ADMIN_EMAIL)
    await page.getByLabel(/password/i).fill('definitely-wrong-password')
    await page.getByRole('button', { name: /sign in/i }).click()

    await expect(
      page.locator('p.text-destructive').filter({ hasNotText: /invalid email address|password is required/i })
    ).toBeVisible({ timeout: 10_000 })

    await expect(page).toHaveURL('/login')
  })

  test('sign-in button is re-enabled after a failed attempt', async ({ page }) => {
    await page.getByLabel(/email/i).fill(ADMIN_EMAIL)
    await page.getByLabel(/password/i).fill('wrongpassword')
    await page.getByRole('button', { name: /sign in/i }).click()

    // Wait for the error to appear, then verify the button is no longer disabled
    await expect(
      page.locator('p.text-destructive').filter({ hasNotText: /invalid email address|password is required/i })
    ).toBeVisible({ timeout: 10_000 })

    await expect(page.getByRole('button', { name: /sign in/i })).toBeEnabled()
  })

  test('clears a previous server error when a new submission starts', async ({ page }) => {
    // First attempt — bad password → error appears
    await page.getByLabel(/email/i).fill(ADMIN_EMAIL)
    await page.getByLabel(/password/i).fill('wrongpassword')
    await page.getByRole('button', { name: /sign in/i }).click()

    const errorParagraph = page
      .locator('p.text-destructive')
      .filter({ hasNotText: /invalid email address|password is required/i })
    await expect(errorParagraph).toBeVisible({ timeout: 10_000 })

    // Second attempt — intercept to inspect the moment just after click
    await page.route('**/api/auth/sign-in/email', async (route) => {
      await new Promise((r) => setTimeout(r, 300))
      await route.continue()
    })

    await page.getByLabel(/password/i).fill('anotherWrongPassword')
    await page.getByRole('button', { name: /sign in/i }).click()

    // The error from the first attempt should be gone during the new in-flight request
    await expect(errorParagraph).not.toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// Protected routes — redirect behaviour
// ---------------------------------------------------------------------------

test.describe('Protected routes', () => {
  test('unauthenticated users visiting "/" are redirected to /login', async ({ page }) => {
    await page.goto('/')
    await page.waitForURL('/login')
    await expect(page).toHaveURL('/login')
  })

  test('unauthenticated users visiting "/users" are redirected to /login', async ({ page }) => {
    await page.goto('/users')
    await page.waitForURL('/login')
    await expect(page).toHaveURL('/login')
  })

  test('unauthenticated users visiting an unknown route are redirected to /login', async ({
    page,
  }) => {
    await page.goto('/some/nonexistent/page')
    // App catches unknown routes with <Navigate to="/" />, and "/" then redirects to /login
    await page.waitForURL('/login')
    await expect(page).toHaveURL('/login')
  })

  test('authenticated admin can access "/users"', async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/users')
    await expect(page).toHaveURL('/users')
    await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// Already-authenticated redirect
// ---------------------------------------------------------------------------

test.describe('Already authenticated', () => {
  test('visiting /login while already authenticated redirects to home', async ({ page }) => {
    await loginAsAdmin(page)
    // Now navigate back to /login
    await page.goto('/login')
    // The LoginPage uses <Navigate to="/" /> when session exists
    await page.waitForURL('/')
    await expect(page).toHaveURL('/')
  })
})

// ---------------------------------------------------------------------------
// Session persistence
// ---------------------------------------------------------------------------

test.describe('Session persistence', () => {
  test('session survives a page reload', async ({ page }) => {
    await loginAsAdmin(page)

    // Reload the page and verify the user is still authenticated
    await page.reload()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('button', { name: /sign out/i })).toBeVisible()
  })

  test('session survives navigating away and back', async ({ page }) => {
    await loginAsAdmin(page)

    await page.goto('/users')
    await expect(page).toHaveURL('/users')

    await page.goto('/')
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('button', { name: /sign out/i })).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// Logout flow
// ---------------------------------------------------------------------------

test.describe('Logout', () => {
  test('clicking "Sign out" ends the session and redirects to /login', async ({ page }) => {
    await loginAsAdmin(page)
    await logout(page)

    await expect(page).toHaveURL('/login')
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
  })

  test('accessing a protected route after logout redirects to /login', async ({ page }) => {
    await loginAsAdmin(page)
    await logout(page)

    // Try to access a protected page directly
    await page.goto('/')
    await page.waitForURL('/login')
    await expect(page).toHaveURL('/login')
  })

  test('sign-out button is not visible on the login page', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('button', { name: /sign out/i })).not.toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// API-level session behaviour
// ---------------------------------------------------------------------------

test.describe('Session cookie behaviour', () => {
  test('a valid session cookie grants access to the /api/me endpoint', async ({ context }) => {
    await loginAsAdminViaAPI(context)

    // context.request reuses the cookies established by loginAsAdminViaAPI
    const response = await context.request.get('http://localhost:3000/api/me')
    expect(response.ok()).toBeTruthy()

    const body = await response.json()
    expect(body.user.email).toBe(ADMIN_EMAIL)
    expect(body.user.role).toBe('admin')
  })

  test('/api/me returns 401 when no session cookie is present', async ({ request }) => {
    const response = await request.get('http://localhost:3000/api/me')
    expect(response.status()).toBe(401)
  })

  test('session cookie is httpOnly (not accessible via JS)', async ({ page }) => {
    await loginAsAdmin(page)

    // document.cookie cannot read httpOnly cookies
    const jsVisibleCookies: string = await page.evaluate(() => document.cookie)
    // The helpdesk auth cookies use the "helpdesk" prefix
    expect(jsVisibleCookies).not.toContain('helpdesk.session')
  })
})

// ---------------------------------------------------------------------------
// Sign-up is disabled
// ---------------------------------------------------------------------------

test.describe('Sign-up is disabled', () => {
  test('the login page has no sign-up link or registration form', async ({ page }) => {
    await page.goto('/login')

    await expect(page.getByRole('link', { name: /sign up|register|create account/i })).not.toBeVisible()
    await expect(page.getByRole('button', { name: /sign up|register|create account/i })).not.toBeVisible()
  })

  test('POSTing to /api/auth/sign-up/email returns an error', async ({ request }) => {
    const response = await request.post('http://localhost:3000/api/auth/sign-up/email', {
      data: {
        email: 'newuser@example.com',
        password: 'password1234',
        name: 'New User',
      },
      headers: { 'Content-Type': 'application/json' },
    })

    // better-auth returns 4xx when sign-up is disabled
    expect(response.status()).toBeGreaterThanOrEqual(400)
  })
})
