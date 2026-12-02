# SauceDemo Playwright Portfolio

End-to-end, API, accessibility, and visual tests for [saucedemo.com](https://www.saucedemo.com) and [jsonplaceholder.typicode.com](https://jsonplaceholder.typicode.com), built with Playwright and TypeScript.

[![E2E](https://github.com/sgudimitla/saucedemo-playwright-portfolio/actions/workflows/e2e.yml/badge.svg)](https://github.com/sgudimitla/saucedemo-playwright-portfolio/actions/workflows/e2e.yml)
[![Accessibility](https://github.com/sgudimitla/saucedemo-playwright-portfolio/actions/workflows/a11y.yml/badge.svg)](https://github.com/sgudimitla/saucedemo-playwright-portfolio/actions/workflows/a11y.yml)

## Project structure

```
pages/          Page Object Model: LoginPage, InventoryPage, CartPage, CheckoutPage
fixtures/       Custom fixtures that inject page objects into tests
tests/
  auth.setup.ts     Logs in once and saves storageState
  login.spec.ts     Login scenarios
  checkout.spec.ts  Full flow, data-driven from data/users.json
  hybrid.spec.ts    API data used in a UI step
  network.spec.ts   Blocked and failing responses via page.route
  api/              API tests (GET, POST, PUT, 404) run in the api project
  a11y/             Axe scans tagged @a11y, with baseline.json
  visual/           Screenshot and 390px reflow checks (Chromium only)
data/           Test data
scripts/        a11y-summary.js builds the CI job summary table
.github/workflows/  e2e.yml, a11y.yml, update-snapshots.yml
```

## Run locally

```bash
npm ci
npx playwright install --with-deps chromium
cp .env.example .env        # then set SAUCE_PASSWORD
npx playwright test --project=chromium
```

Useful commands:

```bash
npx playwright test --ui                 # watch and debug interactively
npx playwright test --grep "@a11y"       # accessibility tests only
npx playwright test --project=api        # API tests only
npx playwright show-report               # open the HTML report
```

## Design choices

- **Page Object Model:** locators and actions live in `pages/`, while assertions stay in the tests. A selector change touches one file.
- **Fixtures:** tests declare the page objects they need instead of building them, so setup stays in one place.
- **Saved session:** a setup project logs in once and reuses the session. Login tests opt out, because they test login itself.
- **Accessibility baseline:** axe fails only on new serious or critical violations, compared against `tests/a11y/baseline.json`. Existing debt is recorded and visible in every run, and the gate tightens as issues are fixed.
- **Sharding and merged reports:** the browser suite runs in parallel shards, and the blob reports merge into one HTML report.
- **Secrets:** the password comes from `.env` locally and from GitHub Secrets in CI, so it never appears in code.

## CI

- **E2E:** runs on push, pull request, nightly, and on demand across Chromium, Firefox, and WebKit with two shards each.
- **Accessibility:** runs the `@a11y` tests and writes a violations table to the job summary.
- Both are required status checks on `main`, so pull requests can't merge until they pass.