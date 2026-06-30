# Implementation Plan: Business Trip Assistant

**Branch**: `001-business-trip-assistant` | **Date**: 2026-06-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-business-trip-assistant/spec.md`

## Summary

A conversational AI assistant that helps employees plan business trips end-to-end (flights, hotels, calendar, manager approval, reservation export) through a polished web chat UI using Adaptive Cards visual style. Core logic is fully decoupled from the chat platform via a strict adapter boundary. The LLM uses structured tool/function calling to orchestrate the flow. All travel data comes from realistic mock providers behind swappable interfaces.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode)

**Primary Dependencies**: Next.js 14+ (App Router), React 18+, Tailwind CSS 3+, OpenAI SDK (for structured function calling)

**Storage**: In-memory session state (no persistent database for demo)

**Testing**: Vitest for unit/integration tests; Playwright for E2E golden-path validation

**Target Platform**: Modern web browsers (Node.js 20 LTS runtime)

**Project Type**: Web application (full-stack Next.js)

**Performance Goals**: Golden-path completion < 60s wall-clock (dominated by LLM latency); UI interactions < 100ms

**Constraints**: Must work with or without LLM API key (deterministic mock LLM fallback); no persistent storage; single concurrent user per session

**Scale/Scope**: Demo application — single user, in-memory state, mock providers

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Demo Reliability (NON-NEGOTIABLE) | ✅ PASS | Golden path is the P1 story; deterministic mock LLM fallback ensures reliability even without API key |
| II. Platform-Agnostic Core (NON-NEGOTIABLE) | ✅ PASS | Strict `core/` vs `adapters/web/` boundary; core has zero adapter imports |
| III. Explainability | ✅ PASS | Every recommendation card includes reason; FR-014 enforced |
| IV. Production-Ready Behavior | ✅ PASS | All edge cases (no results, over-budget, rejection) handled per FR-015 |
| V. Strong Prompting | ✅ PASS | Structured tool/function calling only; prompts version-controlled in `core/llm/` |
| VI. UI Polish | ✅ PASS | Adaptive Cards style, Tailwind, selectable cards with clear buttons |
| VII. Clean Code | ✅ PASS | TypeScript strict, module boundaries enforced via exports |
| VIII. Mock Providers | ✅ PASS | Flight/hotel behind interfaces; realistic seeded data; swappable |

**Gate result**: ALL PASS — proceed to Phase 0.

## Project Structure

### Documentation (this feature)

```text
specs/001-business-trip-assistant/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── core/
│   ├── llm/
│   │   ├── index.ts              # Public API: orchestrate(), LLMProvider interface
│   │   ├── provider.ts           # LLMProvider interface definition
│   │   ├── openai-provider.ts    # OpenAI function-calling implementation
│   │   ├── mock-provider.ts      # Deterministic mock LLM for demo without API key
│   │   ├── prompts/
│   │   │   └── system.ts         # Version-controlled system prompt
│   │   └── tools/
│   │       └── schemas.ts        # Tool/function calling schemas
│   ├── tools/
│   │   ├── index.ts              # Tool registry and dispatcher
│   │   ├── flights.ts            # Flight search tool (calls provider)
│   │   ├── hotels.ts             # Hotel search tool (calls provider)
│   │   ├── calendar.ts           # Calendar event creation tool
│   │   ├── approval.ts           # Approval request/decision tool
│   │   └── export.ts             # Reservation export tool (CSV + JSON)
│   ├── cards/
│   │   ├── index.ts              # Card builder public API
│   │   ├── flight-card.ts        # Flight option card builder
│   │   ├── hotel-card.ts         # Hotel option card builder
│   │   ├── calendar-card.ts      # Calendar events card builder
│   │   ├── approval-card.ts      # Approval request card builder
│   │   └── export-card.ts        # Export download card builder
│   ├── state/
│   │   ├── index.ts              # Session state machine public API
│   │   ├── types.ts              # TripState, ConversationStage enums/types
│   │   └── machine.ts            # State transitions and validation
│   └── providers/
│       ├── flights/
│       │   ├── interface.ts      # FlightProvider interface
│       │   ├── mock.ts           # Mock implementation with seeded data
│       │   └── data.ts           # Realistic seed data (airlines, routes, prices)
│       ├── hotels/
│       │   ├── interface.ts      # HotelProvider interface
│       │   ├── mock.ts           # Mock implementation with seeded data
│       │   └── data.ts           # Realistic seed data (hotels, ratings, locations)
│       └── calendar/
│           ├── interface.ts      # CalendarProvider interface
│           └── mock.ts           # Mock implementation (provisional events)
├── adapters/
│   └── web/
│       ├── app/
│       │   ├── layout.tsx        # Root layout with Tailwind
│       │   ├── page.tsx          # Main chat page (employee view)
│       │   ├── manager/
│       │   │   └── page.tsx      # Manager approval view
│       │   └── api/
│       │       └── chat/
│       │           └── route.ts  # API route bridging web → core
│       ├── components/
│       │   ├── ChatWindow.tsx    # Chat message container
│       │   ├── MessageInput.tsx  # User text input
│       │   ├── CardRenderer.tsx  # Renders core card models as React
│       │   ├── FlightCard.tsx    # Flight option visual component
│       │   ├── HotelCard.tsx     # Hotel option visual component
│       │   ├── CalendarCard.tsx  # Calendar events visual component
│       │   ├── ApprovalCard.tsx  # Approval summary visual component
│       │   └── ExportCard.tsx    # Download links visual component
│       └── lib/
│           └── adapter.ts        # Translates web I/O ↔ core interfaces
└── tests/
    ├── unit/
    │   ├── core/
    │   │   ├── state.test.ts
    │   │   ├── tools.test.ts
    │   │   └── cards.test.ts
    │   └── providers/
    │       ├── flights.test.ts
    │       └── hotels.test.ts
    ├── integration/
    │   └── golden-path.test.ts   # Full flow without UI
    └── e2e/
        └── golden-path.spec.ts   # Playwright E2E test
```

**Structure Decision**: Full-stack Next.js with App Router. The `src/core/` directory is the platform-agnostic boundary. The `src/adapters/web/` directory IS the Next.js app structure (app/, components/, lib/). The `src/core/providers/` subdirectory holds mock implementations behind interfaces.

## Complexity Tracking

No constitution violations — no complexity justification needed.
