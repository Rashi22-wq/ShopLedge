# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a small Express application for billing, inventory, customer credit (Khata), and GST reporting.

- `server.js` configures the HTTP server, middleware, routes, and printable invoice endpoint.
- `routes/` contains API handlers grouped by domain: products, orders, customers, and reports.
- `lib/` contains reusable business logic such as pricing, tax, inventory, ledger, reporting, and JSON storage.
- `public/` contains the browser UI (`index.html`, `js/app.js`, and `css/style.css`).
- `data/db.json` is the local persistence store; treat it as application data, not source code.
- `docs/` contains architecture documentation and diagrams.

There is currently no dedicated test directory.

## Build, Test, and Development Commands

Run commands from this directory (the one containing `package.json`):

```bash
npm install       # Install dependencies
npm start         # Start the server on PORT or http://localhost:3000
npm test          # Placeholder; currently exits with “no test specified”
```

For a different port, use `PORT=3001 npm start` (PowerShell: `$env:PORT=3001; npm start`).

## Coding Style & Naming Conventions

Use two-space indentation, semicolons, and the existing CommonJS style (`require`, `module.exports`). Use `camelCase` for variables and functions, `PascalCase` only for constructors, and lowercase domain-based filenames such as `inventory.js` and `gst-reconciliation` routes. Keep route handlers thin; put calculations and state changes in `lib/` modules. Preserve the existing plain JavaScript compatibility unless the project is deliberately migrated.

No formatter or linter is configured, so review changed files carefully and avoid unrelated formatting changes.

## Testing Guidelines

No test framework or coverage threshold is configured. When adding behavior, add focused tests under `test/` or `tests/`, update `package.json` with the chosen runner, and cover pricing/tax, inventory reservation, order cancellation, and Khata settlement paths. At minimum, manually exercise the affected API endpoint and UI flow before submitting a change.

## Commit & Pull Request Guidelines

No Git history is available in this checkout, so use concise imperative commit subjects, for example `Fix stock reservation on order cancellation`. Pull requests should explain the user-visible behavior, list validation steps, identify data/schema changes, and include screenshots for UI changes. Never commit secrets, production database exports, or unnecessary changes to `data/db.json`.

## Security & Configuration Tips

Review `config.js` before deployment. The admin export endpoint uses a configured key and the app writes directly to `data/db.json`; use environment-specific configuration and protect access in production. Validate all request payloads, especially quantities, amounts, customer IDs, coupons, and payment modes.
