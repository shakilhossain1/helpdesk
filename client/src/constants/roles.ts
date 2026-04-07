export const ROLES = {
  ADMIN: "admin",
  AGENT: "agent",
} as const

export type UserRole = (typeof ROLES)[keyof typeof ROLES]
