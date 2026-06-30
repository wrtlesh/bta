<!--
  Sync Impact Report
  ===================
  Version change: 0.0.0 → 1.0.0 (MAJOR: initial ratification)
  Modified principles: N/A (initial creation)
  Added sections:
    - Core Principles (8 principles)
    - Architecture Constraints
    - Development Workflow
    - Governance
  Removed sections: None
  Templates requiring updates:
    - .specify/templates/plan-template.md ✅ (Constitution Check section compatible)
    - .specify/templates/spec-template.md ✅ (no conflicts)
    - .specify/templates/tasks-template.md ✅ (no conflicts)
  Follow-up TODOs: None
-->

# Business Trip Assistant Constitution

## Core Principles

### I. Demo Reliability Above All (NON-NEGOTIABLE)

The end-to-end "golden path" — employee request → flight selection →
hotel selection → manager approval → reservation export — MUST work
flawlessly on every single run. No crashes, no dead ends, no unhandled
states.

- Reliability beats feature count. A new feature that risks the golden
  path MUST NOT be merged until proven safe.
- Every code change MUST be validated against the full golden-path
  scenario before integration.
- If a failure is detected in the golden path, it takes absolute
  priority over all other work.

### II. Platform-Agnostic Core (NON-NEGOTIABLE)

All assistant logic — LLM intent parsing, tool selection,
flight/hotel/calendar/approval/export tools, and Adaptive Card
builders — MUST live in a transport-agnostic `core/` layer with ZERO
knowledge of the chat platform.

- The chat surface (web today, Microsoft Teams later) is a thin adapter.
- Switching front doors MUST NOT require touching core logic.
- The `core/` module MUST have no imports from any adapter package.
- Adapters translate platform-specific messages into core-defined
  interfaces and render core-produced card payloads back to the platform.

### III. Explainability Is a Feature

Whenever the assistant selects flights, hotels, or makes any decision,
it MUST clearly explain WHY (e.g., budget fit, date match, proximity
to the workshop venue).

- Users MUST always understand the AI's reasoning.
- Explanations MUST be concise, actionable, and tied to the user's
  stated constraints.
- Silent decisions are forbidden — every recommendation shows its
  rationale.

### IV. Production-Ready Behavior

Handle real-world edge cases gracefully — no flights/hotels found,
over-budget options, missing trip dates, rejected approvals.

- Always show clean states and helpful messages; never raw errors or
  blank screens.
- Every error state MUST offer a next step (retry, adjust criteria,
  contact support).
- Timeouts and external-service failures MUST degrade gracefully with
  user-visible messaging.

### V. Strong, Transparent Prompting

System prompts and tool definitions MUST be deliberate, documented,
and version-controlled.

- The LLM uses structured tool/function calling to select tools —
  never ad-hoc string parsing or regex extraction.
- Prompt changes MUST be reviewed as carefully as code changes.
- Tool schemas MUST have explicit descriptions, parameter constraints,
  and example invocations documented alongside the code.

### VI. UI Polish & Usability

The interface MUST be visually consistent and clean, using the Adaptive
Cards visual style (selectable option cards with clear action buttons).

- Every step MUST make the next action obvious to the user.
- Loading states, confirmations, and error states MUST be designed, not
  afterthoughts.
- Card layouts MUST be tested at different viewport widths for
  readability.

### VII. Clean, Modular, Readable Code

TypeScript with clear module boundaries:
`core/tools`, `core/llm`, `core/cards`, `adapters/web`.

- Code MUST be readable, maintainable, and well-typed.
- Module boundaries MUST be enforced via explicit public exports.
- Circular dependencies are forbidden.
- Prefer small, focused functions over monolithic handlers.

### VIII. Mock Providers Behind Real Interfaces

Flight and hotel data come from mock providers seeded with realistic
data, but hidden behind clean interfaces that mimic real external APIs.

- A real provider MUST be swappable without changing any caller.
- Mock data MUST be realistic enough to demonstrate meaningful
  selection logic (varied prices, dates, locations).
- Provider interfaces MUST define error cases (no results, timeout,
  rate-limited) so mocks can simulate them.

## Architecture Constraints

- **Language**: TypeScript (strict mode enabled).
- **Module layout**: `core/` (tools, llm, cards, orchestrator),
  `adapters/` (web, teams-future), `providers/` (flights, hotels,
  calendar, approval, export).
- **Runtime**: Node.js (LTS).
- **Card format**: Adaptive Cards JSON schema — built in `core/cards`,
  rendered by adapters.
- **LLM integration**: Structured function/tool calling only. No
  free-form text parsing for intent detection.
- **State management**: Conversation state lives in `core/`; adapters
  are stateless relay layers.

## Development Workflow

- Every PR MUST include a golden-path smoke test confirming the full
  flow still works.
- Prompt and tool-schema changes MUST be committed alongside their
  implementation code — never out of band.
- Provider interface changes MUST update both the mock and the
  interface definition in the same commit.
- New adapter work MUST NOT introduce any import from `core/` internals
  — only from the public API surface.

## Governance

This constitution supersedes all other development practices for the
Business Trip Assistant project.

**Amendment procedure**:
1. Propose the amendment with rationale.
2. Validate that the amendment does not jeopardize golden-path
   reliability (Principle I).
3. Confirm that the platform-agnostic boundary (Principle II) remains
   intact.
4. Document the change, bump the constitution version, and update
   dependent templates.

**Non-negotiable boundaries**:
- Any feature added MUST NOT jeopardize the reliability of the golden
  path. If a feature cannot coexist safely, it is deferred or rejected.
- The platform-agnostic boundary (`core/` has zero adapter knowledge)
  is non-negotiable. No exception, no "temporary" coupling.

**Compliance**:
- All code reviews MUST verify adherence to these principles.
- Constitution violations block merge.
- Version follows semantic versioning (MAJOR.MINOR.PATCH).

**Version**: 1.0.0 | **Ratified**: 2026-06-30 | **Last Amended**: 2026-06-30
