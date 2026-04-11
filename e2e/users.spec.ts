import { test, expect } from '@playwright/test'
import { loginAsAdminViaAPI } from './helpers/auth'

// Generate a unique suffix once per test run so every run creates a distinct user
// and tests within this serial suite share the same identity across create → edit → delete.
const RUN_ID = Date.now()
const USER_NAME = `Test Agent ${RUN_ID}`
const USER_EMAIL = `agent.${RUN_ID}@example.com`
const USER_PASSWORD = 'password1234'
const UPDATED_NAME = `Updated Agent ${RUN_ID}`

test.describe.serial('User management', () => {
  test.beforeEach(async ({ context }) => {
    await loginAsAdminViaAPI(context)
  })

  // ---------------------------------------------------------------------------
  // 1. Users page — table is visible
  // ---------------------------------------------------------------------------

  test('navigates to /users and shows the users table', async ({ page }) => {
    await page.goto('/users')

    await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Create User' })).toBeVisible()

    // Table column headers
    await expect(page.getByRole('columnheader', { name: 'Name' })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Email' })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Role' })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Status' })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Created' })).toBeVisible()

    // The seeded admin account should always be present
    await expect(page.getByRole('cell', { name: /admin/i }).first()).toBeVisible()
  })

  // ---------------------------------------------------------------------------
  // 2. Create a new user
  // ---------------------------------------------------------------------------

  test('creates a new agent and the user appears in the table', async ({ page }) => {
    await page.goto('/users')

    // Open the Create User dialog
    await page.getByRole('button', { name: 'Create User' }).click()

    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('heading', { name: 'Create User' })).toBeVisible()

    // Fill in the form
    await dialog.getByLabel('Name').fill(USER_NAME)
    await dialog.getByLabel('Email').fill(USER_EMAIL)
    await dialog.getByLabel('Password').fill(USER_PASSWORD)

    await dialog.getByRole('button', { name: 'Create User' }).click()

    // Dialog should close after a successful submission
    await expect(dialog).not.toBeVisible()

    // The new user row must appear in the table
    await expect(page.getByRole('cell', { name: USER_NAME, exact: true })).toBeVisible()
    await expect(page.getByRole('cell', { name: USER_EMAIL, exact: true })).toBeVisible()
  })

  // ---------------------------------------------------------------------------
  // 3. Edit the user — change the name
  // ---------------------------------------------------------------------------

  test('edits the user name and the table reflects the change', async ({ page }) => {
    await page.goto('/users')

    // Wait for the row we created to appear
    await expect(page.getByRole('cell', { name: USER_NAME, exact: true })).toBeVisible()

    // Click the edit button for this specific user
    await page.getByRole('button', { name: `Edit ${USER_NAME}` }).click()

    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('heading', { name: 'Edit User' })).toBeVisible()

    // The name field should be pre-populated
    await expect(dialog.getByLabel('Name')).toHaveValue(USER_NAME)
    await expect(dialog.getByLabel('Email')).toHaveValue(USER_EMAIL)

    // Change the name
    await dialog.getByLabel('Name').clear()
    await dialog.getByLabel('Name').fill(UPDATED_NAME)

    await dialog.getByRole('button', { name: 'Save Changes' }).click()

    // Dialog should close
    await expect(dialog).not.toBeVisible()

    // Updated name should appear in the table; old name should be gone
    await expect(page.getByRole('cell', { name: UPDATED_NAME, exact: true })).toBeVisible()
    await expect(page.getByRole('cell', { name: USER_NAME, exact: true })).not.toBeVisible()
  })

  // ---------------------------------------------------------------------------
  // 4. Delete the user
  // ---------------------------------------------------------------------------

  test('deletes the user and the row is removed from the table', async ({ page }) => {
    await page.goto('/users')

    // Wait for the updated row to appear
    await expect(page.getByRole('cell', { name: UPDATED_NAME, exact: true })).toBeVisible()

    // Click the delete button for this specific user
    await page.getByRole('button', { name: `Delete ${UPDATED_NAME}` }).click()

    // The AlertDialog should open with the correct title and confirmation text
    const alertDialog = page.getByRole('alertdialog')
    await expect(alertDialog.getByRole('heading', { name: 'Delete User' })).toBeVisible()
    await expect(alertDialog.getByText(UPDATED_NAME)).toBeVisible()

    // Confirm deletion
    await alertDialog.getByRole('button', { name: 'Delete' }).click()

    // AlertDialog should close
    await expect(alertDialog).not.toBeVisible()

    // The user row must no longer appear in the table
    await expect(page.getByRole('cell', { name: UPDATED_NAME, exact: true })).not.toBeVisible()
  })
})
