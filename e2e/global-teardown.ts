import { execSync } from 'child_process'

export default async function globalTeardown() {
  // Drop the test database
  try {
    execSync(
      `psql -h localhost -U postgres -c "DROP DATABASE IF EXISTS helpdesk_test WITH (FORCE)"`,
      {
        stdio: 'pipe',
        env: { ...process.env, PGPASSWORD: 'password' },
      }
    )
    console.log('Dropped test database: helpdesk_test')
  } catch (error) {
    console.warn('Failed to drop test database:', error)
  }
}
