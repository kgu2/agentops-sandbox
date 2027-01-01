# Project Instructions

## Technology Stack
- Salesforce Apex
- Lightning Web Components
- Salesforce DX

## Architecture
- Keep business logic in service classes.
- Reuse existing components and services.
- Avoid unnecessary custom objects.

## Coding Standards
- Bulkify Apex logic.
- Enforce CRUD, FLS, and sharing.
- Avoid SOQL and DML inside loops.
- Follow existing naming conventions.

## Testing
- Write Apex unit tests for new functionality.
- Cover positive and negative scenarios.
- Mock external callouts.

## Development Rules
- Do not modify unrelated functionality.
- Do not hardcode Salesforce record IDs.
- Do not commit credentials.
- Do not deploy directly to production.

## Apex
- Apex is not Java. It has no `%` operator: use `Math.mod(a, b)`. The result is negative when `a` is negative.
- The pull request checks only the syntax. The Apex tests run after the merge, before the deployment. Check every type, method and expected value with care.

## Lightning Web Components
- Lint errors fail the checks. Two rules are missed most often:
  - In an arrow function, put a conditional expression in parentheses or use a block with `if`.
  - Dispatch `new CustomEvent('change')`, never `new Event('change')`, also in tests.
- While a wired property loads, it is an object without `data` and `error`. It is not `undefined`. Treat "neither data nor error" as loading.
- In a Jest test, find a base component by `data-id` or by its position. `querySelector('lightning-input[name="price"]')` returns null, because the test stub does not write `name` to the page.
- Test what the user sees, including the loading and the error state.
