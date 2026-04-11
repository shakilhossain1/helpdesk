---
name: Table cell strict mode — use exact:true for name columns
description: getByRole('cell') in UsersTable matches both the name cell and the action-button cell (whose aria-label contains the name), causing strict mode violations
type: feedback
---

When asserting a user's name in the UsersTable, always use `{ name: VALUE, exact: true }`.

Without `exact: true`, Playwright's `getByRole('cell', { name: userName })` resolves to two elements:
1. The `<td>` containing the name text.
2. The `<td>` containing the edit/delete icon buttons, because those buttons carry `aria-label="Edit <name>"` / `aria-label="Delete <name>"` and the cell's accessible name is computed from its children.

**Why:** Playwright strict mode throws when a locator matches more than one element.

**How to apply:** Any time you assert a specific user's name cell in the users table, append `exact: true`:
```ts
await expect(page.getByRole('cell', { name: USER_NAME, exact: true })).toBeVisible()
```
This pattern applies to any table where action-button aria-labels include the row's display text.
