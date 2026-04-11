import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { authClient } from "../lib/auth-client"
import Navbar from "../components/Navbar"
import UsersTable from "../components/UsersTable"
import UserForm from "../components/UserForm"
import type { User } from "../components/UsersTable"
import { Button } from "../components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/ui/alert-dialog"

type DialogState =
  | { mode: "closed" }
  | { mode: "create" }
  | { mode: "edit"; user: User }
  | { mode: "delete"; user: User }

export default function UsersPage() {
  const [dialog, setDialog] = useState<DialogState>({ mode: "closed" })
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const closeDialog = () => {
    setDialog({ mode: "closed" })
    setDeleteError(null)
  }

  const handleDelete = async () => {
    if (dialog.mode !== "delete") return

    setIsDeleting(true)
    setDeleteError(null)

    const { error } = await authClient.admin.banUser({
      userId: dialog.user.id,
    })

    setIsDeleting(false)

    if (error) {
      setDeleteError(error.message || "Failed to delete user")
      return
    }

    queryClient.invalidateQueries({ queryKey: ["users"] })
    closeDialog()
  }

  const isFormOpen = dialog.mode === "create" || dialog.mode === "edit"
  const isDeleteOpen = dialog.mode === "delete"

  return (
    <div className="min-h-screen bg-muted/40">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Users</h1>
          <Button size="lg" onClick={() => setDialog({ mode: "create" })}>
            Create User
          </Button>
        </div>

        <UsersTable
          onEdit={(user) => setDialog({ mode: "edit", user })}
          onDelete={(user) => setDialog({ mode: "delete", user })}
        />

        <Dialog
          open={isFormOpen}
          onOpenChange={(open) => {
            if (!open) closeDialog()
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {dialog.mode === "edit" ? "Edit User" : "Create User"}
              </DialogTitle>
              <DialogDescription>
                {dialog.mode === "edit"
                  ? "Update user details. Leave password blank to keep it unchanged."
                  : "Add a new agent to the helpdesk."}
              </DialogDescription>
            </DialogHeader>
            <UserForm
              key={dialog.mode === "edit" ? dialog.user.id : "create"}
              user={dialog.mode === "edit" ? dialog.user : undefined}
              onSuccess={closeDialog}
            />
          </DialogContent>
        </Dialog>

        <AlertDialog
          open={isDeleteOpen}
          onOpenChange={(open) => {
            if (!open) closeDialog()
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete User</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete{" "}
                {dialog.mode === "delete" && dialog.user.name}? This action
                cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            {deleteError && (
              <p className="text-sm text-destructive">{deleteError}</p>
            )}
            <AlertDialogFooter>
              <AlertDialogCancel size="lg" onClick={closeDialog}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                size="lg"
                disabled={isDeleting}
                onClick={handleDelete}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}
