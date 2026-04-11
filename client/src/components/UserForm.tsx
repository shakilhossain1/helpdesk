import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useQueryClient } from "@tanstack/react-query"
import { authClient } from "../lib/auth-client"
import { ROLES } from "../constants/roles"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { DialogFooter } from "./ui/dialog"
import type { User } from "./UsersTable"

const baseSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().min(1, "Email is required").email("Invalid email address"),
})

const createSchema = baseSchema.extend({
  password: z.string().min(8, "Password must be at least 8 characters"),
})

const editSchema = baseSchema.extend({
  password: z.union([
    z.literal(""),
    z.string().min(8, "Password must be at least 8 characters"),
  ]),
})

type UserFormData = z.infer<typeof editSchema>

interface UserFormProps {
  user?: User
  onSuccess: () => void
}

export default function UserForm({ user, onSuccess }: UserFormProps) {
  const isEditing = !!user
  const queryClient = useQueryClient()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserFormData>({
    resolver: zodResolver(isEditing ? editSchema : createSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      password: "",
    },
  })

  useEffect(() => {
    setServerError(null)
    reset({
      name: user?.name ?? "",
      email: user?.email ?? "",
      password: "",
    })
  }, [user, reset])

  const onSubmit = async (data: UserFormData) => {
    setServerError(null)

    if (isEditing) {
      const { error } = await authClient.admin.updateUser({
        userId: user.id,
        data: { name: data.name, email: data.email },
      })
      if (error) {
        setServerError(error.message || "Failed to update user")
        return
      }

      if (data.password) {
        const { error: pwError } = await authClient.admin.setUserPassword({
          userId: user.id,
          newPassword: data.password,
        })
        if (pwError) {
          setServerError(pwError.message || "User updated but failed to change password")
          return
        }
      }
    } else {
      const { error } = await authClient.admin.createUser({
        name: data.name,
        email: data.email,
        password: data.password,
        role: ROLES.AGENT as "user",
      })
      if (error) {
        setServerError(error.message || "Failed to create user")
        return
      }
    }

    queryClient.invalidateQueries({ queryKey: ["users"] })
    onSuccess()
  }

  return (
    <>
      {serverError && (
        <p className="text-sm text-destructive">{serverError}</p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            placeholder={isEditing ? undefined : "Jane Smith"}
            {...register("name")}
            aria-invalid={!!errors.name}
          />
          {errors.name && (
            <p className="text-sm text-destructive">{errors.name.message}</p>
          )}
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder={isEditing ? undefined : "jane@example.com"}
            {...register("email")}
            aria-invalid={!!errors.email}
          />
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          )}
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder={isEditing ? "Leave blank to keep unchanged" : "Minimum 8 characters"}
            {...register("password")}
            aria-invalid={!!errors.password}
          />
          {errors.password && (
            <p className="text-sm text-destructive">{errors.password.message}</p>
          )}
        </div>
        <DialogFooter>
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting
              ? (isEditing ? "Saving..." : "Creating...")
              : (isEditing ? "Save Changes" : "Create User")}
          </Button>
        </DialogFooter>
      </form>
    </>
  )
}
