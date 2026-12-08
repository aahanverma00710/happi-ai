# HAPI — Happiness AI Companion

HAPI is a multi-agent wellbeing companion that turns a user's goals into a personalized 24-hour daily
schedule across five life categories. The user talks to HAPI. Specialist agents propose small, realistic
steps; a safety validator checks them; and a deterministic scheduler fits them around fixed commitments
such as work and sleep. Progress is tracked per category with daily rings and streaks.

## Wellbeing framework

| Category         | Wellbeing types                                             |
| ---------------- | ----------------------------------------------------------- |
| **Health**       | physical, emotional, cognitive                              |
| **Lifestyle**    | environmental, digital, economic, material, hedonic         |
| **Connection**   | relational, social                                          |
| **Intelligence** | intellectual, identity                                      |
| **Purpose**      | eudaimonic                                                  |

That is 5 categories and 13 wellbeing types. Every task in a schedule belongs to one category and one
wellbeing type, except locked blocks such as work.

## Architecture overview

```
                         ┌──────────────────────────┐
     user  ───chat───▶   │   HAPI supervisor agent  │
                         └────────────┬─────────────┘
                                      │ routes intent
      ┌──────────────┬────────────────┼────────────────┬──────────────┐
      ▼              ▼                ▼                ▼              ▼
   Health        Lifestyle       Connection      Intelligence      Purpose      5 life-category agents
      │              │                │                │              │
   3 agents       5 agents         2 agents         2 agents       1 agent      13 wellbeing agents
      └──────────────┴────────────────┼────────────────┴──────────────┘         (config-driven: one LLM,
                                      │ proposed tasks                            per-agent prompt + RAG)
                                      ▼
                         ┌──────────────────────────┐
                         │     Safety validator     │  blocks unsafe advice, routes crises
                         └────────────┬─────────────┘
                                      ▼
                         ┌──────────────────────────┐
                         │  Deterministic scheduler │  fits tasks around wake/sleep/work
                         └────────────┬─────────────┘
                                      ▼
                         24-hour schedule + rings + streak
```

- **Supervisor (HAPI):** owns the conversation, understands the user's intent, and delegates to category agents.
- **Life-category agents:** one per category. Each one picks which wellbeing agents to involve.
- **Wellbeing agents:** defined in configuration, not code. They share one LLM, and each has its own
  system prompt and a retrieval (RAG) source of research-backed guidance.
- **Safety validator:** every proposal passes through it before it reaches the user. It also escalates
  crisis signals to appropriate resources.
- **Scheduler:** plain deterministic code, not an LLM. It places tasks in free slots before sleep and
  never moves locked blocks.

## Repository structure

| Path            | Description                                            | Status   |
| --------------- | ------------------------------------------------------ | -------- |
| `hapi-web/`     | Web frontend: React + Vite + TypeScript + Tailwind CSS | Done (v1, runs on a mock API) |
| `hapi-backend/` | API and agents: Ktor + Google ADK + Gemini             | Planned  |
| `apps/mobile/`  | Mobile app: React Native / Expo                        | Planned  |

Frontend details live in [hapi-web/README.md](hapi-web/README.md) and
[hapi-web/docs/frontend-spec.md](hapi-web/docs/frontend-spec.md).

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, TanStack Query, React Router
- **Testing:** Vitest, Testing Library, jsdom, MSW (the same mock API is used in the browser and in tests)
- **Backend (planned):** Kotlin + Ktor, Google Agent Development Kit (ADK), Gemini
- **Mobile (planned):** React Native + Expo

## Getting started (frontend)

Prerequisite: **Node.js 20+**.

```bash
cd hapi-web
npm install
npm run dev      # http://localhost:5173, using the in-browser mock API
npm test         # unit and integration tests
npm run build    # type-check and production build
```

**Mock login:** any email with the password `password`.

| Variable         | Purpose                                                             |
| ---------------- | ------------------------------------------------------------------- |
| `VITE_USE_MOCKS` | `true` serves the API from MSW in the browser (default in development) |
| `VITE_API_URL`   | Base URL of a real backend; leave empty for same origin             |

To use a real backend, set `VITE_USE_MOCKS=false` and `VITE_API_URL=<backend url>` in
`hapi-web/.env.development.local`.

## API contract

All endpoints except `/api/auth/*` require `Authorization: Bearer <token>`. A `401` signs the user out.
Times are `HH:mm` (24h) and dates are `YYYY-MM-DD`.

| Method | Path                       | Request                 | Response                                              |
| ------ | -------------------------- | ----------------------- | ----------------------------------------------------- |
| POST   | `/api/auth/login`          | `{ email, password }`   | `{ token, user: { id, email, name } }`, or `401`      |
| POST   | `/api/auth/signup`         | `{ email, password }`   | `{ token, user: { id, email, name } }`                |
| GET    | `/api/profile`             | —                       | `Profile`, or `404` if not onboarded                  |
| PUT    | `/api/profile`             | `Profile`               | `Profile`                                             |
| POST   | `/api/chat`                | `{ message }`           | `{ reply, quickReplies: string[], scheduleChanged }`  |
| GET    | `/api/schedule?date=`      | —                       | `Schedule`                                            |
| POST   | `/api/tasks/:id/complete`  | —                       | `Schedule`                                            |
| POST   | `/api/tasks/:id/skip`      | —                       | `Schedule`                                            |
| POST   | `/api/tasks/:id/undo`      | —                       | `Schedule` (skipped task back to pending)             |

```ts
Profile  { name, wakeTime, sleepTime, workStart, workEnd, goals: string[] }
Schedule { date, tasks: Task[], rings: Record<Category, number /* 0..1 */>, streakDays }
Task     { id, title, start, end, category: Category | null, wellbeingType: string | null,
           status: 'pending' | 'done' | 'skipped' | 'locked' }
Category = 'health' | 'lifestyle' | 'connection' | 'intelligence' | 'purpose'
```

## Roadmap

- [x] **v1 web app + mock API:** onboarding, chat, daily timeline, progress rings, auth flow
- [ ] **Backend with Gemini agents:** supervisor, category and wellbeing agents on Ktor + Google ADK
- [ ] **Safety validator + crisis routing**
- [ ] **Research nugget pipeline:** curated, research-backed guidance indexed for RAG
- [ ] **Mobile app:** React Native / Expo
- [ ] **Gamification:** streak rewards, milestones and weekly reflections

## License

Proprietary — all rights reserved.
