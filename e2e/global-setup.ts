import { execSync } from 'child_process'
import path from 'path'

const TEST_DATABASE_URL = 'postgresql://postgres:password@localhost:5432/helpdesk_test'
const serverDir = path.resolve(__dirname, '../server')

export default async function globalSetup() {
  process.env.TEST_DATABASE_URL = TEST_DATABASE_URL
  process.env.DATABASE_URL = TEST_DATABASE_URL

  // Create the test database (ignore error if it already exists)
  try {
    execSync(`psql -h localhost -U postgres -c "CREATE DATABASE helpdesk_test"`, {
      stdio: 'pipe',
      env: { ...process.env, PGPASSWORD: 'password' },
    })
    console.log('Created test database: helpdesk_test')
  } catch {
    console.log('Test database already exists, continuing...')
  }

  // Run Prisma migrations against the test database
  execSync('bunx prisma migrate deploy', {
    cwd: serverDir,
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
  })

  // Seed the test database
  execSync('bun prisma/seed.ts', {
    cwd: serverDir,
    stdio: 'inherit',
    env: {
      ...process.env,
      DATABASE_URL: TEST_DATABASE_URL,
      BETTER_AUTH_SECRET: '2d08aeb9668b016ee38586cb22583c9d3edaafe580ed7f9c9e224a2fb21f93ee',
      BETTER_AUTH_URL: 'http://localhost:3000',
      ADMIN_EMAIL: 'admin@example.com',
      ADMIN_PASSWORD: 'password1234',
    },
  })

  console.log('Test database setup complete')
}
