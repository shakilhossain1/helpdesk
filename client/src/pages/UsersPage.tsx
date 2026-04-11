import { useState } from "react"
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

type DialogState =
  | { mode: "closed" }
  | { mode: "create" }
  | { mode: "edit"; user: User }

export default function UsersPage() {
  const [dialog, setDialog] = useState<DialogState>({ mode: "closed" })

  const isOpen = dialog.mode !== "closed"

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

        <UsersTable onEdit={(user) => setDialog({ mode: "edit", user })} />

        <Dialog
          open={isOpen}
          onOpenChange={(open) => {
            if (!open) setDialog({ mode: "closed" })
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
              onSuccess={() => setDialog({ mode: "closed" })}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
