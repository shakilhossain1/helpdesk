# E2E Test Writer Memory Index

## Feedback
- [Table cell strict mode](feedback_cell_strict_mode.md) — `getByRole('cell', { name, exact: true })` is required in UsersTable because action-button aria-labels include the row name, causing strict mode violations without `exact: true`
