import { Role } from "@prisma/client"
import { auth } from "../src/lib/auth"

const ADMIN_EMAIL = process.env.ADMIN_EMAIL
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env")
  process.exit(1)
}

async function seed() {
  const existing = await auth.api.createUser({
    body: {
      email: ADMIN_EMAIL!,
      password: ADMIN_PASSWORD!,
      name: "Admin",
      role: Role.admin,
    },
  }).catch((err) => {
    if (err.message?.includes("already exists") || err.status === 422) {
      console.log("Admin user already exists, skipping.")
      return null
    }
    throw err
  })

  if (existing) {
    console.log(`Admin user created: ${ADMIN_EMAIL}`)
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err)
  process.exit(1)
})
