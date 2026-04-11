import { describe, it, expect, vi, beforeEach } from "vitest"
import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axios from "axios"
import { authClient } from "../lib/auth-client"
import UsersPage from "../pages/UsersPage"
import { renderWithProviders } from "../test/test-utils"

vi.mock("axios")
vi.mock("../lib/auth-client", () => ({
  authClient: {
    admin: {
      createUser: vi.fn(),
      updateUser: vi.fn(),
      setUserPassword: vi.fn(),
      banUser: vi.fn(),
    },
    signOut: vi.fn(),
  },
  useSession: () => ({
    data: { user: { name: "Admin", role: "admin" } },
    isPending: false,
  }),
  signIn: vi.fn(),
  signOut: vi.fn(),
}))

const mockedAxios = vi.mocked(axios)
const mockedCreateUser = vi.mocked(authClient.admin.createUser)
const mockedUpdateUser = vi.mocked(authClient.admin.updateUser)
const mockedSetUserPassword = vi.mocked(authClient.admin.setUserPassword)
const mockedBanUser = vi.mocked(authClient.admin.banUser)

const fakeUser = {
  id: "u1",
  name: "Jane Smith",
  email: "jane@example.com",
  role: "agent" as const,
  banned: false,
  createdAt: "2026-01-01T00:00:00Z",
}

const fakeAdmin = {
  id: "u2",
  name: "Admin User",
  email: "admin@example.com",
  role: "admin" as const,
  banned: false,
  createdAt: "2026-01-01T00:00:00Z",
}

async function openCreateDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Create User" }))
  expect(screen.getByRole("dialog")).toBeInTheDocument()
}

async function openEditDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: `Edit ${fakeUser.name}` }))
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
})

describe("Create User", () => {
  beforeEach(() => {
    mockedAxios.get.mockResolvedValue({ data: { users: [] } })
  })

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

    await openCreateDialog(user)
    await user.keyboard("{Escape}")

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })
  })

  it("renders all form fields", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openCreateDialog(user)

    expect(screen.getByLabelText("Name")).toBeInTheDocument()
    expect(screen.getByLabelText("Email")).toBeInTheDocument()
    expect(screen.getByLabelText("Password")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Create User" })).toBeInTheDocument()
  })

  it("shows validation error when name is empty", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openCreateDialog(user)
    await fillForm(user, { email: "jane@example.com", password: "password123" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument()
    })
  })

  it("shows validation error when email is empty", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openCreateDialog(user)
    await fillForm(user, { name: "Jane", password: "password123" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(screen.getByText("Email is required")).toBeInTheDocument()
    })
  })

  it("shows validation error for invalid email", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openCreateDialog(user)
    await fillForm(user, { name: "Jane", email: "test@test", password: "password123" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(screen.getByText("Invalid email address")).toBeInTheDocument()
    })
  })

  it("shows validation error when password is too short", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openCreateDialog(user)
    await fillForm(user, { name: "Jane", email: "jane@example.com", password: "short" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(screen.getByText("Password must be at least 8 characters")).toBeInTheDocument()
    })
  })

  it("shows validation error when name is only spaces", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await openCreateDialog(user)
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

    await openCreateDialog(user)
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

    await openCreateDialog(user)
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

    await openCreateDialog(user)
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

    await openCreateDialog(user)
    await fillForm(user, { name: "Jane Smith", email: "jane@example.com", password: "password123" })
    await user.click(screen.getByRole("button", { name: "Create User" }))

    await waitFor(() => {
      expect(screen.getByText("User already exists")).toBeInTheDocument()
    })

    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })

    await openCreateDialog(user)
    expect(screen.queryByText("User already exists")).not.toBeInTheDocument()
  })
})

describe("Edit User", () => {
  beforeEach(() => {
    mockedAxios.get.mockResolvedValue({ data: { users: [fakeUser] } })
  })

  it("opens the dialog when edit button is clicked", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Edit Jane Smith" }))
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Edit User")).toBeInTheDocument()
  })

  it("populates the form with existing user data", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await openEditDialog(user)

    expect(screen.getByLabelText("Name")).toHaveValue("Jane Smith")
    expect(screen.getByLabelText("Email")).toHaveValue("jane@example.com")
    expect(screen.getByLabelText("Password")).toHaveValue("")
  })

  it("calls updateUser with changed name and email", async () => {
    mockedUpdateUser.mockResolvedValueOnce({ data: {}, error: null } as any)
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await openEditDialog(user)

    const nameInput = screen.getByLabelText("Name")
    await user.clear(nameInput)
    await user.type(nameInput, "Jane Doe")

    await user.click(screen.getByRole("button", { name: "Save Changes" }))

    await waitFor(() => {
      expect(mockedUpdateUser).toHaveBeenCalledWith({
        userId: "u1",
        data: { name: "Jane Doe", email: "jane@example.com" },
      })
    })
    expect(mockedSetUserPassword).not.toHaveBeenCalled()
  })

  it("calls setUserPassword when password is provided", async () => {
    mockedUpdateUser.mockResolvedValueOnce({ data: {}, error: null } as any)
    mockedSetUserPassword.mockResolvedValueOnce({ data: {}, error: null } as any)
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await openEditDialog(user)
    await user.type(screen.getByLabelText("Password"), "newpassword123")
    await user.click(screen.getByRole("button", { name: "Save Changes" }))

    await waitFor(() => {
      expect(mockedSetUserPassword).toHaveBeenCalledWith({
        userId: "u1",
        newPassword: "newpassword123",
      })
    })
  })

  it("does not call setUserPassword when password is blank", async () => {
    mockedUpdateUser.mockResolvedValueOnce({ data: {}, error: null } as any)
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await openEditDialog(user)
    await user.click(screen.getByRole("button", { name: "Save Changes" }))

    await waitFor(() => {
      expect(mockedUpdateUser).toHaveBeenCalled()
    })
    expect(mockedSetUserPassword).not.toHaveBeenCalled()
  })

  it("closes the dialog after successful submission", async () => {
    mockedUpdateUser.mockResolvedValueOnce({ data: {}, error: null } as any)
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await openEditDialog(user)
    await user.click(screen.getByRole("button", { name: "Save Changes" }))

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })
  })

  it("shows server error when updateUser fails", async () => {
    mockedUpdateUser.mockResolvedValueOnce({
      data: null,
      error: { message: "Email already taken" },
    } as any)
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await openEditDialog(user)
    await user.click(screen.getByRole("button", { name: "Save Changes" }))

    await waitFor(() => {
      expect(screen.getByText("Email already taken")).toBeInTheDocument()
    })
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  it("shows server error when setUserPassword fails", async () => {
    mockedUpdateUser.mockResolvedValueOnce({ data: {}, error: null } as any)
    mockedSetUserPassword.mockResolvedValueOnce({
      data: null,
      error: { message: "Password too weak" },
    } as any)
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await openEditDialog(user)
    await user.type(screen.getByLabelText("Password"), "newpassword123")
    await user.click(screen.getByRole("button", { name: "Save Changes" }))

    await waitFor(() => {
      expect(screen.getByText("Password too weak")).toBeInTheDocument()
    })
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  it("shows validation error when password is too short", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await openEditDialog(user)
    await user.type(screen.getByLabelText("Password"), "short")
    await user.click(screen.getByRole("button", { name: "Save Changes" }))

    await waitFor(() => {
      expect(screen.getByText("Password must be at least 8 characters")).toBeInTheDocument()
    })
    expect(mockedUpdateUser).not.toHaveBeenCalled()
  })

  it("shows validation error when name is cleared", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await openEditDialog(user)
    await user.clear(screen.getByLabelText("Name"))
    await user.click(screen.getByRole("button", { name: "Save Changes" }))

    await waitFor(() => {
      expect(screen.getByText("Name is required")).toBeInTheDocument()
    })
    expect(mockedUpdateUser).not.toHaveBeenCalled()
  })

  it("clears server error when dialog is closed and reopened", async () => {
    mockedUpdateUser.mockResolvedValueOnce({
      data: null,
      error: { message: "Email already taken" },
    } as any)
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await openEditDialog(user)
    await user.click(screen.getByRole("button", { name: "Save Changes" }))

    await waitFor(() => {
      expect(screen.getByText("Email already taken")).toBeInTheDocument()
    })

    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })

    await openEditDialog(user)
    expect(screen.queryByText("Email already taken")).not.toBeInTheDocument()
  })
})

describe("Delete User", () => {
  beforeEach(() => {
    mockedAxios.get.mockResolvedValue({ data: { users: [fakeUser, fakeAdmin] } })
  })

  it("shows delete button for agent but not for admin", async () => {
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
      expect(screen.getByText("Admin User")).toBeInTheDocument()
    })

    expect(screen.getByRole("button", { name: "Delete Jane Smith" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Delete Admin User" })).not.toBeInTheDocument()
  })

  it("opens confirmation dialog when delete button is clicked", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await user.click(screen.getByRole("button", { name: "Delete Jane Smith" }))

    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    expect(screen.getByText("Delete User")).toBeInTheDocument()
    expect(screen.getByText(/Are you sure you want to delete Jane Smith/)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument()
  })

  it("closes dialog when Cancel is clicked", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await user.click(screen.getByRole("button", { name: "Delete Jane Smith" }))
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Cancel" }))

    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
    })
  })

  it("calls banUser and closes dialog on confirm", async () => {
    mockedBanUser.mockResolvedValueOnce({ data: {}, error: null } as any)
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await user.click(screen.getByRole("button", { name: "Delete Jane Smith" }))
    await user.click(screen.getByRole("button", { name: "Delete" }))

    await waitFor(() => {
      expect(mockedBanUser).toHaveBeenCalledWith({ userId: "u1" })
    })
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
    })
  })

  it("shows error when banUser fails", async () => {
    mockedBanUser.mockResolvedValueOnce({
      data: null,
      error: { message: "Cannot delete this user" },
    } as any)
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await user.click(screen.getByRole("button", { name: "Delete Jane Smith" }))
    await user.click(screen.getByRole("button", { name: "Delete" }))

    await waitFor(() => {
      expect(screen.getByText("Cannot delete this user")).toBeInTheDocument()
    })
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
  })

  it("closes dialog when Escape is pressed", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UsersPage />)

    await waitFor(() => {
      expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    })

    await user.click(screen.getByRole("button", { name: "Delete Jane Smith" }))
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()

    await user.keyboard("{Escape}")

    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
    })
  })
})
