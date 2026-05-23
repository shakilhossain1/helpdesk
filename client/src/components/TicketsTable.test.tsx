import { describe, it, expect, vi, beforeEach } from "vitest"
import { screen, waitFor } from "@testing-library/react"
import axios from "axios"
import TicketsTable from "./TicketsTable"
import { renderWithProviders } from "../test/test-utils"
import type { Ticket } from "@helpdesk/shared"

vi.mock("axios")

const mockedAxios = vi.mocked(axios)

const defaultProps = {
  statusFilter: "ALL" as const,
  categoryFilter: "ALL" as const,
  search: "",
}

const makeTicket = (overrides: Partial<Ticket> = {}): Ticket => ({
  id: 1,
  subject: "My laptop won't start",
  body: "It just goes black.",
  senderName: "Alice Smith",
  senderEmail: "alice@example.com",
  status: "OPEN",
  category: null,
  messageId: null,
  threadId: null,
  inReplyTo: null,
  assignedToId: null,
  assignedTo: null,
  createdAt: "2026-03-10T00:00:00Z",
  updatedAt: "2026-03-10T00:00:00Z",
  ...overrides,
})

const mockTickets: Ticket[] = [
  makeTicket({ id: 1, subject: "Laptop broken", status: "OPEN", category: "TECHNICAL_QUESTION" }),
  makeTicket({
    id: 2,
    subject: "Refund please",
    senderName: "Bob Jones",
    senderEmail: "bob@example.com",
    status: "RESOLVED",
    category: "REFUND_REQUEST",
    assignedTo: { id: "u1", name: "Agent Dana", email: "dana@helpdesk.com" },
    assignedToId: "u1",
  }),
  makeTicket({
    id: 3,
    subject: "General inquiry",
    senderName: "Carol Lee",
    senderEmail: "carol@example.com",
    status: "CLOSED",
    category: "GENERAL_QUESTION",
  }),
]

beforeEach(() => {
  vi.clearAllMocks()
})

describe("TicketsTable", () => {
  it("renders all column headers", () => {
    mockedAxios.get.mockReturnValueOnce(new Promise(() => {}))
    renderWithProviders(<TicketsTable {...defaultProps} />)

    expect(screen.getByRole("columnheader", { name: /subject/i })).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: /sender/i })).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: /category/i })).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: /status/i })).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: /assigned to/i })).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: /received/i })).toBeInTheDocument()
  })

  it("shows loading skeletons while fetching", () => {
    mockedAxios.get.mockReturnValueOnce(new Promise(() => {}))
    renderWithProviders(<TicketsTable {...defaultProps} />)

    expect(document.querySelectorAll('[class*="animate-pulse"]').length).toBeGreaterThanOrEqual(5)
  })

  it("shows empty state when there are no tickets", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: [] } })
    renderWithProviders(<TicketsTable {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText("No tickets found")).toBeInTheDocument()
    })
  })

  it("renders ticket rows with subject and sender", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: mockTickets } })
    renderWithProviders(<TicketsTable {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText("Laptop broken")).toBeInTheDocument()
    })

    expect(screen.getByText("Refund please")).toBeInTheDocument()
    expect(screen.getByText("General inquiry")).toBeInTheDocument()
    expect(screen.getByText("Alice Smith")).toBeInTheDocument()
    expect(screen.getByText("alice@example.com")).toBeInTheDocument()
    expect(screen.getByText("Bob Jones")).toBeInTheDocument()
    expect(screen.getByText("Carol Lee")).toBeInTheDocument()
  })

  it("renders status badges correctly", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: mockTickets } })
    renderWithProviders(<TicketsTable {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText("OPEN")).toBeInTheDocument()
    })
    expect(screen.getByText("RESOLVED")).toBeInTheDocument()
    expect(screen.getByText("CLOSED")).toBeInTheDocument()
  })

  it("renders category labels correctly", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: mockTickets } })
    renderWithProviders(<TicketsTable {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText("Technical")).toBeInTheDocument()
    })
    expect(screen.getByText("Refund")).toBeInTheDocument()
    expect(screen.getByText("General")).toBeInTheDocument()
  })

  it("shows — for null category", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: { tickets: [makeTicket({ category: null })] },
    })
    renderWithProviders(<TicketsTable {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText("Alice Smith")).toBeInTheDocument()
    })

    const dashes = screen.getAllByText("—")
    expect(dashes.length).toBeGreaterThanOrEqual(1)
  })

  it("shows assigned agent name when ticket is assigned", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: mockTickets } })
    renderWithProviders(<TicketsTable {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText("Agent Dana")).toBeInTheDocument()
    })
  })

  it("shows — for unassigned ticket", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: { tickets: [makeTicket({ assignedTo: null, category: "GENERAL_QUESTION" })] },
    })
    renderWithProviders(<TicketsTable {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText("Alice Smith")).toBeInTheDocument()
    })

    const dashes = screen.getAllByText("—")
    expect(dashes.length).toBeGreaterThanOrEqual(1)
  })

  it("formats the received date with toLocaleDateString", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: { tickets: [makeTicket({ createdAt: "2026-03-10T00:00:00Z" })] },
    })
    renderWithProviders(<TicketsTable {...defaultProps} />)

    await waitFor(() => {
      expect(
        screen.getByText(new Date("2026-03-10T00:00:00Z").toLocaleDateString())
      ).toBeInTheDocument()
    })
  })

  it("shows error message when the API call fails", async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error("Network error"))
    renderWithProviders(<TicketsTable {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText("Something went wrong")).toBeInTheDocument()
    })
  })

  it("fetches tickets from /api/tickets", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: [] } })
    renderWithProviders(<TicketsTable {...defaultProps} />)

    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledWith("/api/tickets", expect.any(Object))
    })
  })

  it("passes status filter as query param when not ALL", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: [] } })
    renderWithProviders(<TicketsTable {...defaultProps} statusFilter="OPEN" />)

    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledWith(
        "/api/tickets",
        expect.objectContaining({ params: expect.objectContaining({ status: "OPEN" }) })
      )
    })
  })

  it("passes category filter as query param when not ALL", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: [] } })
    renderWithProviders(<TicketsTable {...defaultProps} categoryFilter="REFUND_REQUEST" />)

    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledWith(
        "/api/tickets",
        expect.objectContaining({ params: expect.objectContaining({ category: "REFUND_REQUEST" }) })
      )
    })
  })

  it("passes search as query param when non-empty", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: [] } })
    renderWithProviders(<TicketsTable {...defaultProps} search="portal" />)

    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledWith(
        "/api/tickets",
        expect.objectContaining({ params: expect.objectContaining({ search: "portal" }) })
      )
    })
  })
})
