import 'dotenv/config'
import { PrismaClient, Role } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const email = process.env.ADMIN_EMAIL!
  const password = process.env.ADMIN_PASSWORD!

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    console.log(`Admin already exists: ${email}`)
    return
  }

  const hashed = await bcrypt.hash(password, 12)
  await prisma.user.create({
    data: {
      name: 'Admin',
      email,
      password: hashed,
      role: Role.ADMIN,
    },
  })

  console.log(`Admin created: ${email}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
