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
