import { test, expect } from '@playwright/test'
import { loginAsAdminViaAPI } from './helpers/auth'

const WEBHOOK_URL = 'http://localhost:3000/api/webhooks/inbound-email'

/** Unique suffix per test run to avoid cross-run collisions. */
const RUN_ID = Date.now()

/** Unique message-ID helper for webhook calls within this run. */
function uid() {
  return `${RUN_ID}-${Math.random().toString(36).slice(2, 7)}`
}

test.describe.serial('Tickets page', () => {
  test.beforeEach(async ({ context }) => {
    await loginAsAdminViaAPI(context)
  })

  // ---------------------------------------------------------------------------
  // 1. Page structure — heading and column headers
  // ---------------------------------------------------------------------------

  test('shows heading and table column headers', async ({ page }) => {
    await page.goto('/tickets')

    await expect(page.getByRole('heading', { name: 'Tickets' })).toBeVisible()

    await expect(page.getByRole('columnheader', { name: '#' })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Subject' })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Sender' })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Category' })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Status' })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Assigned To' })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Received' })).toBeVisible()
  })

  // ---------------------------------------------------------------------------
  // 2. Table rows — ticket created via webhook appears with correct data
  // ---------------------------------------------------------------------------

  test('displays a ticket created via the inbound-email webhook', async ({ page, request }) => {
    const subject = `Help with order ${RUN_ID}`
    const senderName = `Grace ${RUN_ID}`
    const senderEmail = `grace.${RUN_ID}@example.com`

    // Create the ticket via the no-auth webhook endpoint
    const response = await request.post(WEBHOOK_URL, {
      data: {
        from: `${senderName} <${senderEmail}>`,
        subject,
        body: 'I need help with my recent order.',
        messageId: `<tickets-test-${uid()}@example.com>`,
      },
    })
    expect(response.status()).toBe(201)

    await page.goto('/tickets')

    // Scope all assertions to the row that contains this run's subject so the
    // test stays independent of any other tickets already in the database.
    const row = page.getByRole('row').filter({ hasText: subject })
    await expect(row).toBeVisible()

    // Subject, sender name, sender email, and status badge must all be present
    // within that row.
    await expect(row.getByText(subject)).toBeVisible()
    await expect(row.getByText(senderName)).toBeVisible()
    await expect(row.getByText(senderEmail)).toBeVisible()
    await expect(row.getByText('OPEN')).toBeVisible()
  })

  // ---------------------------------------------------------------------------
  // 3. Category badge — GENERAL_QUESTION shows "General"; null shows "—"
  // ---------------------------------------------------------------------------

  test('shows "General" badge for GENERAL_QUESTION category', async ({ page, context }) => {
    const subject = `General question ${RUN_ID}`

    // The webhook does not accept a category; use the authenticated API instead.
    // Use context.request so the session cookie from loginAsAdminViaAPI is sent.
    const createResponse = await context.request.post('http://localhost:3000/api/tickets', {
      data: {
        subject,
        body: 'This is a general enquiry.',
        senderEmail: `student.${RUN_ID}@example.com`,
        senderName: `Student ${RUN_ID}`,
        category: 'GENERAL_QUESTION',
      },
    })
    expect(createResponse.status()).toBe(201)

    await page.goto('/tickets')

    const row = page.getByRole('row').filter({ hasText: subject })

    await expect(row).toBeVisible()
    // The category badge renders inside the row. Use a role=cell scoped to the
    // badge text so we don't accidentally match "General" inside the subject.
    await expect(row.getByRole('cell').filter({ hasText: /^General$/ })).toBeVisible()
  })

  test('shows "—" in the Category column when category is null', async ({ page, request }) => {
    const subject = `No category ticket ${RUN_ID}`

    // Webhook-created tickets have no category set (null).
    const response = await request.post(WEBHOOK_URL, {
      data: {
        from: `Henry <henry.${RUN_ID}@example.com>`,
        subject,
        body: 'Just a plain email with no category.',
        messageId: `<no-cat-${uid()}@example.com>`,
      },
    })
    expect(response.status()).toBe(201)

    await page.goto('/tickets')

    // Find the row for this specific ticket and assert the em-dash placeholder
    const row = page.getByRole('row').filter({ hasText: subject })
    await expect(row).toBeVisible()

    // The category cell renders an em-dash (—) span when category is null
    await expect(row.getByText('—').first()).toBeVisible()
  })
})
