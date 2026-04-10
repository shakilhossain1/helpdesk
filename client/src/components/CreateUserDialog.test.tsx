import { describe, it, expect, vi, beforeEach } from "vitest"
import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axios from "axios"
import { authClient } from "../lib/auth-client"
import UsersPage from "../pages/UsersPage"
import { renderWithProviders } from "../test/test-utils"

vi.mock("axios")
vi.mock("../lib/auth-client", () => ({
  authClient: { admin: { createUser: vi.fn() }, signOut: vi.fn() },
  useSession: () => ({
    data: { user: { name: "Admin", role: "admin" } },
    isPending: false,
  }),
  signIn: vi.fn(),
  signOut: vi.fn(),
}))

const mockedAxios = vi.mocked(axios)
const mockedCreateUser = vi.mocked(authClient.admin.createUser)

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Create User" }))
  expect(screen.getByRole("dialog")).toBeInTheDocument()
}

async function fillForm(
  user: ReturnType<typeof userEvent.setup>,
  values: { name?: string; email?: string; password?: string }
) {
  if (values.name) await user.type(screen.getByLabelText("Name"), values.name)
  if (values.email) await user.type(screen.getByLabelText("Email"), values.email)
  if (values.password) await user.type(screen.getByLabelText("Password"), values.password)
}

beforeEach(() => {
  vi.clearAllMocks()
  mockedAxios.get.mockResolvedValue({ data: { users: [] } })
})

describe("CreateUserDialog", () => {
  it("opens the dialog when Create User button is clicked", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Create User" }))

    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Add a new agent to the helpdesk.")).toBeInTheDocument()
  })

  it("closes the dialog when Escape is pressed", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openDialog(user)
    await user.keyboard("{Escape}")

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })
  })

  it("closes the dialog when clicking outside (backdrop)", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openDialog(user)

    const backdrop = document.querySelector("[data-slot='dialog-overlay']")!
    await user.click(backdrop)

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })
  })
})

describe("Create user form", () => {
  it("renders all form fields", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openDialog(user)

    expect(screen.getByLabelText("Name")).toBeInTheDocument()
    expect(screen.getByLabelText("Email")).toBeInTheDocument()
    expect(screen.getByLabelText("Password")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Create User" })).toBeInTheDocument()
  })

  it("shows validation error when name is empty", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openDialog(user)
    await fillForm(user, { email: "jane@example.com", password: "password123" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument()
    })
  })

  it("shows validation error when email is empty", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openDialog(user)
    await fillForm(user, { name: "Jane", password: "password123" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(screen.getByText("Email is required")).toBeInTheDocument()
    })
  })

  it("shows validation error for invalid email", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openDialog(user)
    await fillForm(user, { name: "Jane", email: "test@test", password: "password123" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(screen.getByText("Invalid email address")).toBeInTheDocument()
    })
  })

  it("shows validation error when password is too short", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openDialog(user)
    await fillForm(user, { name: "Jane", email: "jane@example.com", password: "short" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(screen.getByText("Password must be at least 8 characters")).toBeInTheDocument()
    })
  })

  it("shows validation error when name is only spaces", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openDialog(user)
    await fillForm(user, { name: "   ", email: "jane@example.com", password: "password123" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument()
    })
  })

  it("calls createUser with correct data on valid submission", async () => {
    mockedCreateUser.mockResolvedValueOnce({ data: {}, error: null } as any)
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openDialog(user)
    await fillForm(user, { name: "Jane Smith", email: "jane@example.com", password: "password123" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(mockedCreateUser).toHaveBeenCalledWith({
        name: "Jane Smith",
        email: "jane@example.com",
        password: "password123",
        role: "agent",
      })
    })
  })

  it("closes the dialog after successful submission", async () => {
    mockedCreateUser.mockResolvedValueOnce({ data: {}, error: null } as any)
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openDialog(user)
    await fillForm(user, { name: "Jane Smith", email: "jane@example.com", password: "password123" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })
  })

  it("displays server error on failed submission", async () => {
    mockedCreateUser.mockResolvedValueOnce({
      data: null,
      error: { message: "User already exists" },
    } as any)
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openDialog(user)
    await fillForm(user, { name: "Jane Smith", email: "jane@example.com", password: "password123" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(screen.getByText("User already exists")).toBeInTheDocument()
    })
  })

  it("keeps the dialog open when submission fails", async () => {
    mockedCreateUser.mockResolvedValueOnce({
      data: null,
      error: { message: "User already exists" },
    } as any)
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openDialog(user)
    await fillForm(user, { name: "Jane Smith", email: "jane@example.com", password: "password123" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(screen.getByText("User already exists")).toBeInTheDocument()
    })
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  it("clears server error when dialog is closed and reopened", async () => {
    mockedCreateUser.mockResolvedValueOnce({
      data: null,
      error: { message: "User already exists" },
    } as any)
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openDialog(user)
    await fillForm(user, { name: "Jane Smith", email: "jane@example.com", password: "password123" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(screen.getByText("User already exists")).toBeInTheDocument()
    })

    // Close and reopen
    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })

    await openDialog(user)
    expect(screen.queryByText("User already exists")).not.toBeInTheDocument()
  })
})
