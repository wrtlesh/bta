# Tasks: Business Trip Assistant

**Input**: Design documents from `/specs/001-business-trip-assistant/`

**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/, quickstart.md

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Full-stack Next.js**: `src/core/` (platform-agnostic), `src/adapters/web/` (Next.js app)
- Structure per plan.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, tooling, and configuration

- [X] T001 Initialize Next.js 14+ project with TypeScript strict mode and App Router in project root
- [X] T002 Configure Tailwind CSS 3+ with a clean design-token palette in tailwind.config.ts
- [X] T003 [P] Create .env.example documenting OPENAI_API_KEY (optional), OPENAI_MODEL, and LLM_PROVIDER (openai|mock)
- [ ] T004 [P] Configure Vitest for unit/integration tests and Playwright for E2E tests in vitest.config.ts and playwright.config.ts
- [X] T005 [P] Configure path aliases (@core, @adapters, @providers) in tsconfig.json for clean imports

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core type system, state machine, provider interfaces, and LLM infrastructure that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T006 Define all shared TypeScript types (TripRequest, FlightOption, HotelOption, CalendarEvent, ApprovalRequest, ReservationExport, ConversationStage enum) in src/core/state/types.ts
- [X] T007 Implement conversation state machine with stage transitions and validation in src/core/state/machine.ts
- [X] T008 Create session state public API (getSession, createSession, updateSession, resetSession) in src/core/state/index.ts
- [X] T009 [P] Define FlightProvider interface (searchFlights method, FlightSearchParams, FlightSearchResult types) in src/core/providers/flights/interface.ts
- [X] T010 [P] Define HotelProvider interface (searchHotels method, HotelSearchParams, HotelSearchResult types) in src/core/providers/hotels/interface.ts
- [X] T011 [P] Define CalendarProvider interface (createEvents method, CalendarEventParams types) in src/core/providers/calendar/interface.ts
- [ ] T012 Define LLMProvider interface (chat method accepting messages and tools, returning tool calls or text) in src/core/llm/provider.ts
- [ ] T013 Define all LLM tool schemas with Zod (search_flights, search_hotels, create_calendar_events, submit_approval, generate_export) in src/core/llm/tools/schemas.ts
- [ ] T014 Write the version-controlled system prompt defining the assistant personality, role, and tool-usage instructions in src/core/llm/prompts/system.ts
- [X] T015 Define CardModel base interface and all card type interfaces (FlightOptionsCard, HotelOptionsCard, CalendarEventsCard, ApprovalRequestCard, ApprovalResultCard, ExportReadyCard) in src/core/cards/types.ts

**Checkpoint**: Foundation ready — type system, state machine, all interfaces defined. User story implementation can begin.

---

## Phase 3: User Story 1 — Golden-Path Trip Booking (Priority: P1) 🎯 MVP

**Goal**: Employee can complete the full flow: request → flight selection → hotel selection → calendar → approval → export

**Independent Test**: A user opens the app, types a trip request, and completes the entire flow without external help or instructions

### Core Providers (US1)

- [X] T016 [P] [US1] Seed realistic flight data (7+ airlines, 50+ routes, varied prices/times/stops) in src/core/providers/flights/data.ts
- [X] T017 [P] [US1] Implement mock flight provider that filters/scores seeded data by origin, destination, dates, and budget in src/core/providers/flights/mock.ts
- [X] T018 [P] [US1] Seed realistic hotel data (30+ hotels per major city, varied ratings/prices/distances) in src/core/providers/hotels/data.ts
- [X] T019 [P] [US1] Implement mock hotel provider that filters/scores seeded data by destination, dates, and remaining budget in src/core/providers/hotels/mock.ts
- [X] T020 [P] [US1] Implement mock calendar provider that generates provisional events from trip selections in src/core/providers/calendar/mock.ts

### Core Tools (US1)

- [X] T021 [US1] Implement flight search tool that calls FlightProvider and returns top 3–5 scored options in src/core/tools/flights.ts
- [X] T022 [US1] Implement hotel search tool that calls HotelProvider and returns top 3–5 scored options in src/core/tools/hotels.ts
- [X] T023 [US1] Implement calendar creation tool that calls CalendarProvider and returns event list in src/core/tools/calendar.ts
- [X] T024 [US1] Implement approval submission tool that creates ApprovalRequest in session store in src/core/tools/approval.ts
- [X] T025 [US1] Implement export generation tool that produces CSV and JSON from session data in src/core/tools/export.ts
- [X] T026 [US1] Create tool registry mapping tool names to implementations and dispatcher function in src/core/tools/index.ts

### Core Card Builders (US1)

- [X] T027 [P] [US1] Build flight options card builder producing FlightOptionsCard from search results in src/core/cards/flight-card.ts
- [X] T028 [P] [US1] Build hotel options card builder producing HotelOptionsCard from search results in src/core/cards/hotel-card.ts
- [X] T029 [P] [US1] Build calendar events card builder producing CalendarEventsCard from event list in src/core/cards/calendar-card.ts
- [X] T030 [P] [US1] Build approval request card builder producing ApprovalRequestCard from trip summary in src/core/cards/approval-card.ts
- [X] T031 [P] [US1] Build export ready card builder producing ExportReadyCard with download URLs in src/core/cards/export-card.ts
- [X] T032 [US1] Create card builder public API that routes tool results to appropriate card builders in src/core/cards/index.ts

### LLM Integration (US1)

- [X] T033 [US1] Implement OpenAI provider using Vercel AI SDK with structured tool calling and maxSteps in src/core/llm/openai-provider.ts
- [X] T034 [US1] Implement deterministic mock LLM provider with stage-based rule engine for golden path in src/core/llm/mock-provider.ts
- [X] T035 [US1] Create LLM orchestrator public API (selectProvider based on env, orchestrate conversation turn) in src/core/llm/index.ts

### Web Adapter — API Routes (US1)

- [X] T036 [US1] Implement POST /api/chat streaming route bridging web requests to core orchestrator in src/adapters/web/app/api/chat/route.ts
- [X] T037 [US1] Implement GET /api/approvals returning pending approvals from session store in src/adapters/web/app/api/approvals/route.ts
- [X] T038 [US1] Implement POST /api/approvals/[id]/decide processing manager approve/reject in src/adapters/web/app/api/approvals/[id]/decide/route.ts
- [X] T039 [US1] Implement GET /api/export/[tripId] returning CSV or JSON download in src/adapters/web/app/api/export/[tripId]/route.ts
- [ ] T040 [US1] Create web adapter bridge translating between Vercel AI SDK messages and core interfaces in src/adapters/web/lib/adapter.ts

### Web Adapter — UI Components (US1)

- [X] T041 [US1] Create root layout with Tailwind, fonts, and navigation tabs (Chat | Manager) in src/adapters/web/app/layout.tsx
- [X] T042 [US1] Create ChatWindow component displaying message history and card payloads in src/adapters/web/components/ChatWindow.tsx
- [X] T043 [US1] Create MessageInput component with text input, send button, and name prompt mode in src/adapters/web/components/MessageInput.tsx
- [X] T044 [US1] Create CardRenderer component that maps CardModel types to React card components in src/adapters/web/components/CardRenderer.tsx
- [X] T045 [P] [US1] Create FlightCard component rendering flight options with Select buttons in Adaptive Card style in src/adapters/web/components/FlightCard.tsx
- [X] T046 [P] [US1] Create HotelCard component rendering hotel options with Select buttons in Adaptive Card style in src/adapters/web/components/HotelCard.tsx
- [X] T047 [P] [US1] Create CalendarCard component rendering provisional events with confirm button in src/adapters/web/components/CalendarCard.tsx
- [X] T048 [P] [US1] Create ApprovalCard component rendering trip summary with Approve/Reject for manager view in src/adapters/web/components/ApprovalCard.tsx
- [X] T049 [P] [US1] Create ExportCard component rendering download links for CSV and JSON in src/adapters/web/components/ExportCard.tsx

### Web Adapter — Pages (US1)

- [X] T050 [US1] Build employee chat page with useChat hook, session management, and CardRenderer integration in src/adapters/web/app/page.tsx
- [X] T051 [US1] Build manager approval page with polling for pending approvals and decision UI in src/adapters/web/app/manager/page.tsx
- [X] T052 [US1] Implement session ID generation (sessionStorage) and employee name prompt flow in src/adapters/web/app/page.tsx

**Checkpoint**: Golden path functional end-to-end. Employee can request → select flight → select hotel → view calendar → get approval → download export.

---

## Phase 4: User Story 2 — Budget Awareness (Priority: P2)

**Goal**: Running budget total tracked; over-budget options clearly flagged; "all over budget" scenario handled gracefully

**Independent Test**: Request a trip with a tight budget; verify over-budget flags appear on cards, remaining budget shown on hotel cards, and "all over budget" message displays when appropriate

- [ ] T053 [P] [US2] Add budget tracking logic (withinBudget flag, overBudgetBy calculation) to flight search tool results in src/core/tools/flights.ts
- [ ] T054 [P] [US2] Add remaining-budget-after-flight calculation and budget indicators to hotel search tool results in src/core/tools/hotels.ts
- [ ] T055 [US2] Build budget warning card builder producing BudgetWarningCard when all options exceed budget in src/core/cards/budget-warning-card.ts
- [ ] T056 [US2] Add budget indicator UI (green within/red over badge, overage amount) to FlightCard and HotelCard components in src/adapters/web/components/FlightCard.tsx and HotelCard.tsx
- [ ] T057 [US2] Create BudgetWarningCard React component with overage range and adjustment suggestions in src/adapters/web/components/BudgetWarningCard.tsx
- [ ] T058 [US2] Handle "all options over budget" scenario in chat flow: show budget warning card + closest alternatives in src/core/tools/flights.ts and hotels.ts

**Checkpoint**: Budget tracking complete. Over-budget is always visible; "all over budget" is handled gracefully.

---

## Phase 5: User Story 3 — Explainable Recommendations (Priority: P2)

**Goal**: Every flight and hotel card shows a specific, constraint-tied reason explaining why it was recommended

**Independent Test**: Complete a booking and verify every flight card and hotel card shows a "why" reason referencing at least one user constraint (budget, dates, proximity, schedule)

- [X] T059 [P] [US3] Implement multi-factor scoring for flights (price fit, arrival time fit, fewest stops, shortest duration) in src/core/providers/flights/mock.ts
- [X] T060 [P] [US3] Implement multi-factor scoring for hotels (budget fit, star rating, venue proximity, value ratio) in src/core/providers/hotels/mock.ts
- [X] T061 [US3] Generate human-readable recommendation reason strings from top scoring factors for flights in src/core/tools/flights.ts
- [X] T062 [US3] Generate human-readable recommendation reason strings from top scoring factors for hotels in src/core/tools/hotels.ts

**Checkpoint**: Every recommendation has a clear, specific reason tied to user constraints.

---

## Phase 6: User Story 4 — Trip Preparation Checklist (Priority: P3)

**Goal**: After approval, the assistant offers a contextual packing/prep checklist based on destination and trip length

**Independent Test**: Complete golden path through approval; verify a relevant checklist is offered; verify declining it ends the conversation gracefully

- [ ] T063 [US4] Define checklist tool schema in src/core/llm/tools/schemas.ts and add to tool registry in src/core/tools/index.ts
- [ ] T064 [US4] Implement checklist generation logic (destination-aware, duration-aware items) in src/core/tools/checklist.ts
- [ ] T065 [US4] Build checklist card builder producing ChecklistCard in src/core/cards/checklist-card.ts
- [ ] T066 [US4] Create ChecklistCard React component with checkable items in Adaptive Card style in src/adapters/web/components/ChecklistCard.tsx
- [ ] T067 [US4] Update mock LLM provider to call checklist tool after approval confirmation in src/core/llm/mock-provider.ts

**Checkpoint**: Checklist offered after approval; graceful handling if declined.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Error handling, edge cases, testing, documentation

- [ ] T068 [P] Build error card builder producing user-friendly ErrorCard with retry suggestions in src/core/cards/error-card.ts
- [ ] T069 [P] Create ErrorCard React component with friendly messaging and retry action in src/adapters/web/components/ErrorCard.tsx
- [X] T070 Implement graceful edge-case handling across all tools: no flights found, no hotels found, missing trip info (clarifying questions), manager rejection flow in src/core/tools/*.ts
- [X] T071 Add loading/thinking states to ChatWindow (typing indicator while LLM processes) in src/adapters/web/components/ChatWindow.tsx
- [X] T072 Implement conversation reset after export delivery (clear session, show greeting) in src/core/state/machine.ts and src/adapters/web/app/page.tsx
- [ ] T073 [P] Write golden-path integration test (core only, no UI) validating full flow with mock LLM in src/tests/integration/golden-path.test.ts
- [ ] T074 [P] Write Playwright E2E test executing full golden path through the web UI in src/tests/e2e/golden-path.spec.ts
- [ ] T075 [P] Write unit tests for state machine transitions in src/tests/unit/core/state.test.ts
- [ ] T076 [P] Write unit tests for mock flight and hotel providers in src/tests/unit/providers/flights.test.ts and hotels.test.ts
- [X] T077 Create README.md documenting: architecture overview, module boundaries, setup instructions, golden-path demo script, environment variables, and how Teams adapter would be added

**Checkpoint**: All edge cases handled, golden-path tested end-to-end, project documented and ready to demo.

---

## Dependencies

```mermaid
graph TD
    P1[Phase 1: Setup] --> P2[Phase 2: Foundational]
    P2 --> P3[Phase 3: US1 Golden Path]
    P3 --> P4[Phase 4: US2 Budget Awareness]
    P3 --> P5[Phase 5: US3 Explainability]
    P3 --> P6[Phase 6: US4 Checklist]
    P3 --> P7[Phase 7: Polish]
    P4 --> P7
    P5 --> P7
    P6 --> P7
```

**User Story Independence**:
- US2, US3, US4 can all be developed in parallel after US1 is complete
- US2 and US3 enhance existing US1 components (cards, tools) without structural changes
- US4 adds new files only — no conflict with US2/US3

## Parallel Execution Examples

**Within Phase 2** (all [P] tasks):
- T009, T010, T011 (provider interfaces) — different files, no dependencies
- T006 must complete before T007, T008

**Within Phase 3** (provider implementation):
- T016, T017, T018, T019, T020 — different provider directories, fully parallel
- T027, T028, T029, T030, T031 — different card builders, fully parallel
- T045, T046, T047, T048, T049 — different React components, fully parallel

**Across Phases 4–6** (after Phase 3):
- All three phases can run in parallel since they touch different aspects of existing files

## Implementation Strategy

**MVP Scope**: Phase 1 + Phase 2 + Phase 3 (US1 Golden Path) = minimum viable demo

The golden path (US1) alone delivers:
- Full conversational flow from request to export
- Working flight and hotel selection with cards
- Manager approval with separate view
- CSV/JSON export download
- Works with or without API key (mock LLM fallback)

After MVP: US2 (budget), US3 (explanations), US4 (checklist) add progressive polish.
Final: Phase 7 (error handling, tests, docs) hardens for demo day.
