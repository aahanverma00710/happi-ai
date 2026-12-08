# hapi — web

hapi (happiness ai) is a wellbeing companion that turns your goals into a personalised 24-hour schedule.
This is the React + TypeScript + Vite frontend (Tailwind CSS v4, TanStack Query, React Router, MSW).
The full spec lives in [docs/frontend-spec.md](docs/frontend-spec.md). For the project overview and
architecture, see the [root README](../README.md).

## Getting started

```bash
npm install          # once
npm run dev          # http://localhost:5173, using the in-browser mock API
```

### Mock login

With mocks on, sign in with **any email** and the password **`password`**. Any other password shows the
"don't match" error. Sign-up accepts anything. A fresh session has no profile, so you go through onboarding first.

The mock backend lives in memory, so reloading the page resets the profile and schedule. Your token stays
in `localStorage` (`hapi_token`), so after a reload you land on onboarding again. Clear the token or use
"sign in" to start over.

## Scripts

| Command              | What it does                                  |
| -------------------- | --------------------------------------------- |
| `npm run dev`        | Start the Vite dev server                     |
| `npm run build`      | Type-check and build for production (`dist/`) |
| `npm run preview`    | Serve the production build locally            |
| `npm test`           | Run the test suite once (Vitest + RTL + MSW)  |
| `npm run test:watch` | Run tests in watch mode                       |
| `npm run lint`       | Lint with ESLint                              |

## Mock API vs. real backend

| Variable         | Meaning                                                                    |
| ---------------- | -------------------------------------------------------------------------- |
| `VITE_USE_MOCKS` | `true` starts the MSW service worker (`src/mocks`) before the app renders. |
| `VITE_API_URL`   | API base URL, e.g. `https://api.hapi.example`. Empty means same origin.     |

`.env.development` sets `VITE_USE_MOCKS=true`, so `npm run dev` uses mocks. Production builds never
start the mocks unless `VITE_USE_MOCKS=true` is set explicitly.

To develop against a real backend, create `.env.development.local` (git-ignored):

```bash
VITE_USE_MOCKS=false
VITE_API_URL=http://localhost:8000
```

Or pass the variables inline: `VITE_USE_MOCKS=false VITE_API_URL=http://localhost:8000 npm run dev`.

### Backend contract

All requests except `/api/auth/*` send `Authorization: Bearer <token>`. Any `401` on an authenticated
request clears the token and returns the user to `/login`.

| Method | Path                            | Response                                         |
| ------ | ------------------------------- | ------------------------------------------------ |
| POST   | `/api/auth/login`               | `{ token, user: { id, email, name } }`, or 401   |
| POST   | `/api/auth/signup`              | same as login                                    |
| GET    | `/api/profile`                  | `Profile`, or **404** if not onboarded           |
| PUT    | `/api/profile`                  | `Profile`                                        |
| POST   | `/api/chat` `{ message }`       | `{ reply, quickReplies, scheduleChanged }`       |
| GET    | `/api/schedule?date=YYYY-MM-DD` | `Schedule`                                       |
| POST   | `/api/tasks/:id/complete`       | `Schedule`                                       |
| POST   | `/api/tasks/:id/skip`           | `Schedule`                                       |
| POST   | `/api/tasks/:id/undo`           | `Schedule` (sets a skipped task back to pending) |

`/undo` isn't in the original spec. It backs the "Undo" link on skipped tasks, so the backend needs it too.
Types are in `src/api/types.ts`. If the API runs on another origin, it must allow CORS for this app,
including the `Authorization` header.

## Project layout

```
src/
  api/         types, fetch client (token + 401 handling), query client + keys
  auth/        AuthProvider, RequireAuth, token storage
  mocks/       MSW handlers (in-memory state, resetMockState), browser worker, node server
  theme/       tokens.ts (design tokens, mirrored in index.css @theme), categories.ts
  components/  Logo, Header, ProgressRing, ChatPanel, MessageBubble, QuickReplies, Timeline,
               TaskCard, BottomTabs, Toast, PillButton, CategoryChip
  pages/       Login, Onboarding, Main
  hooks/       useAuth, useProfile, useSchedule, useChat, useTaskActions (+ useToast, useNow, useMediaQuery)
  utils/       time.ts, schedule.ts (ring maths), ring.ts (SVG geometry)
  test/        Vitest setup (MSW node server) and renderApp helper
```

## Tests

Tests run in jsdom against the same MSW handlers the browser uses. `src/test/setup.ts` starts the node
server and, after every test, calls `resetMockState()` and `localStorage.clear()`. In a test:

- `renderApp(route, { token: true })` renders the whole app already signed in. Pass a string to use a
  specific token, for example a stale one.
- `resetMockState({ profile })` starts the mock backend already onboarded.
- `getMockState()` lets you assert what the backend received.
