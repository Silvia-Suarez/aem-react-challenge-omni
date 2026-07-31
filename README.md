# AEM React Challenge — Scaffold

Next.js 14 (App Router) + TypeScript strict starter for the technical
assessment. See **`TASK.md`** for the brief.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Testing

```bash
npm test
```

Jest + React Testing Library are already configured (`jest.config.ts`,
`jest.setup.ts`). No tests are written yet — that's part of the task.

## Notes on the mock backend

There's no separate mock server to run. The endpoints under `/api/*` are
real Next.js Route Handlers that simulate the backend (AEM headless content,
order history, and a Cognito-style auth flow with short-lived tokens). Treat
them exactly like real APIs — including their edge cases.

## Stack

- Next.js 14 (App Router), TypeScript strict
- Redux Toolkit + React Query available as dependencies (not wired up —
  that's part of the task)
- Jest + React Testing Library
