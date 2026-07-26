# agentkit-frontend

Developer dashboard for [AgentKit](../README.md) — connect an existing Node.js
backend, turn its APIs into AI tools, and manage the agents that use them.

## Stack

- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- Tailwind CSS v4, shadcn (`base-nova` style, `@base-ui/react` primitives)
- Lucide React icons

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it redirects to `/dashboard`.

## Current status

The UI is fully built against **mock data** in `lib/mock-data.ts` — every
page works end-to-end without a running backend. Once `agentkit-backend` is
up, point the app at it:

```bash
# .env.local
NEXT_PUBLIC_API_URL="http://localhost:5000/api"
```

...then replace the bodies of the functions in `lib/mock-data.ts` (`getAgents`,
`createAgent`, etc.) with real `fetch` calls. Every function's signature is
already shaped like the real API response, so callers don't need to change.

The playground's live execution trace works the same way: `lib/playground-simulator.ts`
yields the exact SSE event sequence (`agent_started`, `tool_started`,
`tool_completed`, `message_delta`, `agent_completed`) the real
`GET /api/agents/:id/chat/stream` endpoint will produce. Swap its internals
for a real `EventSource`/stream reader when that endpoint exists.

## Pages

| Route               | Description                                         |
| ------------------- | --------------------------------------------------- |
| `/dashboard`        | Stats + recent agents/executions                    |
| `/agents`           | Agent list                                          |
| `/agents/new`       | 4-step agent creation wizard                        |
| `/agents/[id]`      | Agent detail — edit / activate-deactivate / delete  |
| `/agents/[id]/edit` | Edit wizard (reuses the creation wizard)            |
| `/playground`       | Chat with an agent, live execution trace            |
| `/executions`       | Execution history table                             |
| `/executions/[id]`  | Execution detail — reuses the playground's trace UI |
| `/api-keys`         | Generate/revoke API keys (reveal-once pattern)      |
| `/settings`         | Workspace + backend connection settings             |

## Project structure

```
app/(app)/       Route group — every page here gets the sidebar/header shell
components/ui/   Base primitives (button, card, table, select, ...)
components/      Feature components, grouped by domain (agents, playground, ...)
lib/             Types, mock data, and the playground event simulator
```

## Known limitations (mock-data stage)

- No auth — every page is unauthenticated.
- `lib/mock-data.ts` mutates an in-memory array, so create/edit/delete only
  persist for the life of the dev server process.
- API keys are mock-generated locally; there's no real hashing/storage yet.
