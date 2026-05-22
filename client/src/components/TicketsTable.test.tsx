import { describe, it, expect, vi, beforeEach } from "vitest"
import { screen, waitFor } from "@testing-library/react"
import axios from "axios"
import TicketsTable from "./TicketsTable"
import { renderWithProviders } from "../test/test-utils"
import type { Ticket } from "@helpdesk/shared"

vi.mock("axios")

const mockedAxios = vi.mocked(axios)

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
    renderWithProviders(<TicketsTable />)

    expect(screen.getByRole("columnheader", { name: "#" })).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: "Subject" })).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: "Sender" })).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: "Category" })).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: "Status" })).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: "Assigned To" })).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: "Received" })).toBeInTheDocument()
  })

  it("shows loading skeletons while fetching", () => {
    mockedAxios.get.mockReturnValueOnce(new Promise(() => {}))
    renderWithProviders(<TicketsTable />)

    expect(document.querySelectorAll('[class*="animate-pulse"]').length).toBeGreaterThanOrEqual(5)
  })

  it("shows empty state when there are no tickets", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: [] } })
    renderWithProviders(<TicketsTable />)

    await waitFor(() => {
      expect(screen.getByText("No tickets yet")).toBeInTheDocument()
    })
  })

  it("renders ticket rows with subject and sender", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: mockTickets } })
    renderWithProviders(<TicketsTable />)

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

  it("renders ticket IDs with # prefix", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: mockTickets } })
    renderWithProviders(<TicketsTable />)

    await waitFor(() => {
      expect(screen.getByText("#1")).toBeInTheDocument()
    })
    expect(screen.getByText("#2")).toBeInTheDocument()
    expect(screen.getByText("#3")).toBeInTheDocument()
  })

  it("renders status badges correctly", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: mockTickets } })
    renderWithProviders(<TicketsTable />)

    await waitFor(() => {
      expect(screen.getByText("OPEN")).toBeInTheDocument()
    })
    expect(screen.getByText("RESOLVED")).toBeInTheDocument()
    expect(screen.getByText("CLOSED")).toBeInTheDocument()
  })

  it("renders category labels correctly", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: mockTickets } })
    renderWithProviders(<TicketsTable />)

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
    renderWithProviders(<TicketsTable />)

    await waitFor(() => {
      expect(screen.getByText("Alice Smith")).toBeInTheDocument()
    })

    // The category cell should show the em-dash placeholder
    const dashes = screen.getAllByText("—")
    expect(dashes.length).toBeGreaterThanOrEqual(1)
  })

  it("shows assigned agent name when ticket is assigned", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: mockTickets } })
    renderWithProviders(<TicketsTable />)

    await waitFor(() => {
      expect(screen.getByText("Agent Dana")).toBeInTheDocument()
    })
  })

  it("shows — for unassigned ticket", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: { tickets: [makeTicket({ assignedTo: null, category: "GENERAL_QUESTION" })] },
    })
    renderWithProviders(<TicketsTable />)

    await waitFor(() => {
      expect(screen.getByText("Alice Smith")).toBeInTheDocument()
    })

    // Assigned To column shows —
    const dashes = screen.getAllByText("—")
    expect(dashes.length).toBeGreaterThanOrEqual(1)
  })

  it("formats the received date with toLocaleDateString", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: { tickets: [makeTicket({ createdAt: "2026-03-10T00:00:00Z" })] },
    })
    renderWithProviders(<TicketsTable />)

    await waitFor(() => {
      expect(
        screen.getByText(new Date("2026-03-10T00:00:00Z").toLocaleDateString())
      ).toBeInTheDocument()
    })
  })

  it("shows error message when the API call fails", async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error("Network error"))
    renderWithProviders(<TicketsTable />)

    await waitFor(() => {
      expect(screen.getByText("Something went wrong")).toBeInTheDocument()
    })
  })

  it("fetches tickets from /api/tickets", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { tickets: [] } })
    renderWithProviders(<TicketsTable />)

    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledWith("/api/tickets")
    })
  })
})
