import { describe, it, expect, vi, beforeEach } from "vitest"
import { screen, waitFor } from "@testing-library/react"
import axios from "axios"
import UsersPage from "./UsersPage"
import { renderWithProviders } from "../test/test-utils"

vi.mock("axios")
vi.mock("../lib/auth-client", () => ({
  authClient: { signOut: vi.fn() },
  useSession: () => ({
    data: { user: { name: "Admin", role: "admin" } },
    isPending: false,
  }),
  signIn: vi.fn(),
  signOut: vi.fn(),
}))

const mockedAxios = vi.mocked(axios)

const mockUsers = [
  {
    id: "1",
    name: "Alice Admin",
    email: "alice@example.com",
    role: "admin" as const,
    banned: false,
    createdAt: "2026-01-15T00:00:00Z",
  },
  {
    id: "2",
    name: "Bob Agent",
    email: "bob@example.com",
    role: "agent" as const,
    banned: false,
    createdAt: "2026-02-20T00:00:00Z",
  },
  {
    id: "3",
    name: "Charlie Banned",
    email: "charlie@example.com",
    role: "agent" as const,
    banned: true,
    createdAt: "2026-03-10T00:00:00Z",
  },
]

beforeEach(() => {
  vi.clearAllMocks()
})

describe("UsersPage", () => {
  it("renders the page heading", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { users: [] } })
    renderWithProviders(<UsersPage />)

    expect(screen.getByRole("heading", { name: "Users" })).toBeInTheDocument()
  })

  it("shows loading skeletons while fetching", () => {
    mockedAxios.get.mockReturnValueOnce(new Promise(() => {})) // never resolves
    renderWithProviders(<UsersPage />)

    const table = screen.getByRole("table")
    expect(table).toBeInTheDocument()
    // 5 skeleton rows, each with multiple skeleton cells
    expect(document.querySelectorAll('[class*="animate-pulse"]').length).toBeGreaterThanOrEqual(5)
  })

  it("renders user data in the table", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { users: mockUsers } })
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Alice Admin")).toBeInTheDocument()
    })

    expect(screen.getByText("alice@example.com")).toBeInTheDocument()
    expect(screen.getByText("Bob Agent")).toBeInTheDocument()
    expect(screen.getByText("bob@example.com")).toBeInTheDocument()
    expect(screen.getByText("Charlie Banned")).toBeInTheDocument()
    expect(screen.getByText("charlie@example.com")).toBeInTheDocument()
  })

  it("displays correct role badges", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { users: mockUsers } })
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Alice Admin")).toBeInTheDocument()
    })

    expect(screen.getByText("admin")).toBeInTheDocument()
    expect(screen.getAllByText("agent")).toHaveLength(2)
  })

  it("displays Active badge for non-banned users and Banned badge for banned users", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { users: mockUsers } })
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Alice Admin")).toBeInTheDocument()
    })

    expect(screen.getAllByText("Active")).toHaveLength(2)
    expect(screen.getByText("Banned")).toBeInTheDocument()
  })

  it("shows the correct user count", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { users: mockUsers } })
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("3 users")).toBeInTheDocument()
    })
  })

  it("uses singular 'user' for a single user", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: { users: [mockUsers[0]] },
    })
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("1 user")).toBeInTheDocument()
    })
  })

  it("shows empty state when no users exist", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { users: [] } })
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("No users found")).toBeInTheDocument()
    })

    expect(screen.getByText("0 users")).toBeInTheDocument()
  })

  it("shows error message when the API call fails", async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error("Network error"))
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Something went wrong")).toBeInTheDocument()
    })
  })

  it("renders table headers", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { users: [] } })
    renderWithProviders(<UsersPage />)

    expect(screen.getByText("Name")).toBeInTheDocument()
    expect(screen.getByText("Email")).toBeInTheDocument()
    expect(screen.getByText("Role")).toBeInTheDocument()
    expect(screen.getByText("Status")).toBeInTheDocument()
    expect(screen.getByText("Created")).toBeInTheDocument()
  })

  it("formats the created date", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: { users: [mockUsers[0]] },
    })
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Alice Admin")).toBeInTheDocument()
    })

    // Date should be formatted via toLocaleDateString
    const dateCell = screen.getByText(
      new Date("2026-01-15T00:00:00Z").toLocaleDateString()
    )
    expect(dateCell).toBeInTheDocument()
  })

  it("fetches users from /api/users", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { users: [] } })
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledWith("/api/users")
    })
  })
})
