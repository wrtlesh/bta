# Research: Business Trip Assistant

**Feature**: 001-business-trip-assistant | **Date**: 2026-06-30

## 1. LLM Integration: Vercel AI SDK vs. Direct OpenAI SDK

**Decision**: Use **Vercel AI SDK** (`ai` + `@ai-sdk/openai`) with Next.js App Router.

**Rationale**:
- Built-in `useChat` hook manages client-side conversation history and streaming
- Native support for multi-turn tool calling with `maxSteps` (LLM calls tool → result fed back → LLM continues)
- Streaming responses with `streamText` / `toDataStreamResponse()` work out-of-the-box with App Router
- Tool schemas defined via Zod for type-safe validation
- Reduces boilerplate for multi-turn orchestration — critical for the golden path where 5+ tool calls happen sequentially

**Alternatives considered**:
- **Direct OpenAI SDK**: More control over request/response lifecycle but requires manual multi-turn loop, manual streaming, and more code. Better for complex logging needs but overkill for demo.
- **LangChain**: Heavy abstraction, large bundle, too much for this use case.

## 2. Adaptive Cards Rendering: Custom Tailwind Components

**Decision**: Build **custom React components with Tailwind CSS** that visually match Adaptive Cards style.

**Rationale**:
- Official `adaptivecards` package is ~500KB, designed for vanilla JS, poor React integration
- `adaptivecards-react` is unmaintained
- For the demo, visual fidelity means "looks like Adaptive Cards" (card layout, buttons, fact sets) — not full schema compliance
- Custom Tailwind components: lightweight, full control, native React composition
- Components needed: Card wrapper, TextBlock, FactSet, ActionSet (buttons), Image

**Alternatives considered**:
- **Official `adaptivecards` npm**: Maximum spec compliance but heavy, difficult to style with Tailwind, DOM-based rendering conflicts with React
- **Headless renderer + custom theme**: No maintained React-compatible headless option exists

## 3. Mock LLM Fallback: Hybrid State Machine + Rule Engine

**Decision**: **State-machine-driven mock** that returns pre-scripted tool calls based on conversation stage and extracted user inputs.

**Rationale**:
- Demo MUST work without an API key (Constitution Principle I — reliability)
- Mock maps conversation stage → deterministic tool call response
- Simple keyword extraction (destination, dates, budget) drives which mock response is returned
- Tool execution results are the same regardless of LLM provider (real or mock) — keeps the flow consistent

**Alternatives considered**:
- **Pure hardcoded script**: Too brittle, breaks on any input variation
- **Pure rule engine**: More complex to implement and debug; overkill for a demo with a known golden path

## 4. State Management: Client + Server Hybrid

**Decision**: **Client-side `useChat` (Vercel AI SDK)** for message history + **server-side in-memory Map** for trip state (selected flight, hotel, approval status).

**Rationale**:
- `useChat` handles message rendering, streaming, optimistic updates
- Server-side session store (Map keyed by sessionId) persists trip selections across tool calls and enables the Manager View to read approval requests
- SessionId generated on first load, stored in sessionStorage
- No database needed — in-memory is sufficient for a demo
- Manager View reads pending approvals from the same in-memory store

**Alternatives considered**:
- **Pure client-side**: Can't coordinate manager approval (separate tab needs shared state)
- **Database (SQLite/Redis)**: Adds deployment complexity for no demo benefit

## 5. Mock Travel Data: Deterministic Seeded Generation

**Decision**: **50–100 flights and 30–50 hotels per destination**, deterministically seeded by destination + date so searches are reproducible.

**Rationale**:
- Need a pool large enough to select 3–5 "best" options with meaningful variation
- Deterministic seeding ensures same search = same results = reliable demo
- Varied fields (price, times, stops, ratings, distances) enable genuine recommendation logic

**Flight data fields**: id, airline, flightNumber, origin, destination, departureTime, arrivalTime, price, stops, duration, class

**Hotel data fields**: id, name, starRating, pricePerNight, distanceToVenue (km), amenities[], address, neighborhood

**Airlines to seed**: Lufthansa, Austrian Airlines, Ryanair, KLM, Air France, Eurowings, easyJet

**Recommendation scoring factors**:
- Flights: price fit, arrival time fit, fewest stops, shortest duration
- Hotels: budget fit, highest rating, closest to venue, best value (price÷rating)

**Alternatives considered**:
- **Hardcoded 5 flights/5 hotels**: Too few to demonstrate selection logic; feels fake
- **Random generation per request**: Non-reproducible; breaks golden-path testing

## Summary of Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Runtime | Node.js 20 LTS | Server runtime |
| Framework | Next.js 14+ (App Router) | Full-stack web framework |
| UI | React 18+ + Tailwind CSS 3+ | Chat UI and Adaptive Card components |
| LLM SDK | Vercel AI SDK (`ai` + `@ai-sdk/openai`) | Structured tool calling + streaming |
| Validation | Zod | Tool parameter schemas |
| Testing | Vitest (unit/integration) + Playwright (E2E) | Golden-path validation |
| Mock LLM | Custom state machine (in `core/llm/mock-provider.ts`) | Deterministic fallback |
| State | In-memory Map (server) + useChat (client) | Session + approval coordination |
