# Business Trip Assistant

An AI-powered conversational assistant that helps employees plan business trips end-to-end: flights → hotels → calendar → manager approval → reservation export.

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                    Web Adapter (Next.js)                  │
│  src/app/           - Pages (Chat, Manager)              │
│  src/components/    - React card components              │
│  src/app/api/       - REST routes (chat, approvals, export)│
└─────────────────────────┬────────────────────────────────┘
                          │
┌─────────────────────────▼────────────────────────────────┐
│                Platform-Agnostic Core                     │
│                                                          │
│  src/core/llm/       - LLM provider interface + router   │
│    ├── orchestrator.ts   - Deterministic mock (fallback) │
│    ├── openai-provider.ts - OpenAI function-calling      │
│    ├── prompts.ts        - System prompt (versioned)     │
│    ├── tools.ts          - Tool/function schemas         │
│    └── index.ts          - Provider router               │
│                                                          │
│  src/core/tools/     - Business logic tools              │
│    ├── flights.ts    - Flight search                     │
│    ├── hotels.ts     - Hotel search                      │
│    ├── calendar.ts   - Calendar event creation           │
│    ├── approval.ts   - Submit/decide approval            │
│    └── export.ts     - CSV + JSON export generation      │
│                                                          │
│  src/core/providers/ - Data provider interfaces + mocks  │
│    ├── flights/      - FlightProvider + MockFlightProvider│
│    ├── hotels/       - HotelProvider + MockHotelProvider  │
│    └── calendar/     - CalendarProvider + mock            │
│                                                          │
│  src/core/cards/     - Card model builders (UI-agnostic) │
│  src/core/state/     - Session state machine (in-memory) │
└──────────────────────────────────────────────────────────┘
```

### Key Design Decisions

- **Platform-agnostic core**: `src/core/` has zero imports from `src/app/` or `src/components/`. A Teams adapter or CLI could reuse the entire core.
- **LLM fallback**: When `LLM_PROVIDER=mock` (default), the app runs a deterministic stage-based orchestrator — no API key needed.
- **Function calling**: When `LLM_PROVIDER=openai`, the LLM selects tools based on conversation context (not string matching).
- **Card model pattern**: Core produces platform-agnostic card models; adapters render them as React components (web) or could render Adaptive Cards JSON (Teams).
- **In-memory state**: No database — session state lives in a `Map`. Restarts clear all sessions.

## Prerequisites

- Node.js 20+
- npm 9+

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment config (mock mode works out of the box)
cp .env.example .env.local

# 3. Start dev server
npm run dev

# 4. Open http://localhost:3000
```

### Using real OpenAI (optional)

```bash
# In .env.local:
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o
```

## Golden Path Demo Script

Walk through the entire flow in ~60 seconds:

1. **Open** http://localhost:3000
2. **Enter name**: `Alex`
3. **Describe trip**: `I need to go to Berlin from Vienna, March 3 to March 5, budget 1500 EUR`
4. **Select flights**: Click an outbound flight and a return flight, then "Confirm Flight Selection"
5. **Select hotel**: Click "Select This Hotel" on any option
6. **Confirm calendar**: Click "Looks good, submit for approval"
7. **Switch to Manager view**: Open http://localhost:3000/manager in a new tab
8. **Approve**: Click "✓ Approve"
9. **Back to Chat tab**: The export card appears automatically (polling detects the approval)
10. **Download**: Click "Download JSON" or "Download CSV"

### Edge Cases to Try

- **Missing info**: Say "Berlin next week" — assistant asks for missing dates/budget
- **Budget pressure**: Set budget to 200 EUR — see over-budget warnings
- **Rejection**: In Manager view, click "✗ Reject" with a reason — employee sees clear message + can re-plan

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Chat page (employee)
│   ├── manager/page.tsx    # Manager approval page
│   ├── layout.tsx          # Root layout with nav
│   └── api/
│       ├── chat/route.ts   # POST /api/chat
│       ├── approvals/      # GET + POST approval endpoints
│       └── export/         # GET /api/export/[tripId]
├── components/
│   ├── NavTabs.tsx         # Navigation tabs
│   ├── CardRenderer.tsx    # Card type → component mapper
│   └── cards/              # Individual card components
│       ├── FlightCard.tsx
│       ├── HotelCard.tsx
│       ├── CalendarCard.tsx
│       ├── ApprovalResultCard.tsx
│       └── ExportCard.tsx
└── core/                   # Platform-agnostic business logic
    ├── llm/                # LLM providers + orchestration
    ├── tools/              # Tool implementations
    ├── providers/          # Data providers (mock)
    ├── cards/              # Card model builders
    └── state/              # Session state machine
```

## Adding a Microsoft Teams Adapter

The core is designed for multi-platform deployment. To add Teams:

1. **Create `src/adapters/teams/`** with a Bot Framework adapter
2. **Map card models → Adaptive Cards JSON** using `src/core/cards/` output
3. **Route incoming messages** through the same `getProvider().handleMessage()` interface
4. **Handle approvals** via Teams Adaptive Card action handlers instead of the web `/manager` page
5. **Export delivery** — send the Adaptive Card with file attachment links

The core tools, providers, state machine, and LLM orchestration remain identical.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `LLM_PROVIDER` | No | `mock` | `mock` for deterministic demo, `openai` for real LLM |
| `OPENAI_API_KEY` | Only if openai | — | OpenAI API key |
| `OPENAI_MODEL` | No | `gpt-4o` | Model to use for function calling |
