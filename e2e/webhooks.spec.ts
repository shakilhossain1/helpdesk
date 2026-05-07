import { test, expect } from '@playwright/test'

const WEBHOOK_URL = 'http://localhost:3000/api/webhooks/inbound-email'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Unique suffix per test to avoid cross-test message-ID collisions. */
function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

// ---------------------------------------------------------------------------
// Inbound email webhook
// ---------------------------------------------------------------------------

test.describe('POST /api/webhooks/inbound-email', () => {
  // -------------------------------------------------------------------------
  // 1. Creates a new ticket from a "Name <email>" sender
  // -------------------------------------------------------------------------

  test('creates a new ticket and returns 201 with parsed sender fields', async ({ request }) => {
    const messageId = `<create-test-${uid()}@example.com>`

    const response = await request.post(WEBHOOK_URL, {
      data: {
        from: 'Alice <alice@example.com>',
        subject: 'Help with my order',
        body: 'I need help with order #1234.',
        messageId,
      },
    })

    expect(response.status()).toBe(201)

    const { ticket } = await response.json()
    expect(typeof ticket.id).toBe('number')
    expect(ticket.senderName).toBe('Alice')
    expect(ticket.senderEmail).toBe('alice@example.com')
    expect(ticket.status).toBe('OPEN')
    expect(ticket.subject).toBe('Help with my order')
    expect(ticket.threadId).toBe(messageId)
  })

  // -------------------------------------------------------------------------
  // 2. Parses a plain email address (no display name)
  // -------------------------------------------------------------------------

  test('parses a plain email sender — senderName and senderEmail both equal the address', async ({
    request,
  }) => {
    const messageId = `<plain-email-${uid()}@example.com>`

    const response = await request.post(WEBHOOK_URL, {
      data: {
        from: 'bob@example.com',
        subject: 'Quick question',
        body: 'What are your opening hours?',
        messageId,
      },
    })

    expect(response.status()).toBe(201)

    const { ticket } = await response.json()
    expect(ticket.senderName).toBe('bob@example.com')
    expect(ticket.senderEmail).toBe('bob@example.com')
  })

  // -------------------------------------------------------------------------
  // 3. Idempotency — duplicate messageId returns the existing ticket
  // -------------------------------------------------------------------------

  test('returns the existing ticket on a duplicate messageId (idempotency)', async ({ request }) => {
    const messageId = `<idempotent-${uid()}@example.com>`
    const payload = {
      from: 'Carol <carol@example.com>',
      subject: 'Duplicate test',
      body: 'First submission.',
      messageId,
    }

    // First POST — creates the ticket
    const first = await request.post(WEBHOOK_URL, { data: payload })
    expect(first.status()).toBe(201)
    const { ticket: originalTicket } = await first.json()

    // Second POST — same messageId
    const second = await request.post(WEBHOOK_URL, { data: payload })
    expect(second.status()).toBe(200)
    const { ticket: duplicateTicket } = await second.json()

    // Must be the same ticket, no duplicate created
    expect(duplicateTicket.id).toBe(originalTicket.id)
    expect(duplicateTicket.messageId).toBe(messageId)
  })

  // -------------------------------------------------------------------------
  // 4. Threading — reply appended to the original ticket
  // -------------------------------------------------------------------------

  test('appends a reply to the original ticket and returns the same ticket id', async ({
    request,
  }) => {
    const msgA = `<thread-A-${uid()}@example.com>`
    const msgB = `<thread-B-${uid()}@example.com>`

    // Create the original ticket (ticket A)
    const responseA = await request.post(WEBHOOK_URL, {
      data: {
        from: 'Dave <dave@example.com>',
        subject: 'Initial query',
        body: 'This is my first message.',
        messageId: msgA,
      },
    })
    expect(responseA.status()).toBe(201)
    const { ticket: ticketA } = await responseA.json()

    // Post a reply that references ticket A via inReplyTo
    const responseB = await request.post(WEBHOOK_URL, {
      data: {
        from: 'Dave <dave@example.com>',
        subject: 'Re: Initial query',
        body: 'This is my follow-up.',
        messageId: msgB,
        inReplyTo: msgA,
      },
    })
    // Threading returns the *updated* existing ticket — status is 200
    expect(responseB.status()).toBe(200)
    const { ticket: ticketB } = await responseB.json()

    // Same ticket updated — not a new one
    expect(ticketB.id).toBe(ticketA.id)
    expect(ticketB.status).toBe('OPEN')

    // Body must contain both messages separated by ---
    expect(ticketB.body).toContain('This is my first message.')
    expect(ticketB.body).toContain('---')
    expect(ticketB.body).toContain('This is my follow-up.')
  })

  // -------------------------------------------------------------------------
  // 5. Validation — missing required fields returns 400
  // -------------------------------------------------------------------------

  test('returns 400 when body is missing', async ({ request }) => {
    const response = await request.post(WEBHOOK_URL, {
      data: {
        from: 'Eve <eve@example.com>',
        subject: 'Missing body field',
        // body intentionally omitted
      },
    })

    expect(response.status()).toBe(400)

    const json = await response.json()
    expect(json.error).toBeTruthy()
  })

  test('returns 400 when from is missing', async ({ request }) => {
    const response = await request.post(WEBHOOK_URL, {
      data: {
        subject: 'Missing from field',
        body: 'Some body text.',
      },
    })

    expect(response.status()).toBe(400)

    const json = await response.json()
    expect(json.error).toBeTruthy()
  })

  test('returns 400 when subject is missing', async ({ request }) => {
    const response = await request.post(WEBHOOK_URL, {
      data: {
        from: 'Frank <frank@example.com>',
        body: 'Some body text.',
      },
    })

    expect(response.status()).toBe(400)

    const json = await response.json()
    expect(json.error).toBeTruthy()
  })
})
