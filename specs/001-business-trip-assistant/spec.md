# Feature Specification: Business Trip Assistant

**Feature Branch**: `001-business-trip-assistant`

**Created**: 2026-06-30

**Status**: Draft

**Input**: User description: "Build a Business Trip Assistant — a conversational AI assistant helping employees plan and book business trips end-to-end with manager approval, delivered as a polished web chat app using Adaptive Cards."

## Clarifications

### Session 2026-06-30

- Q: How should the assistant determine the employee's departure city? → A: The assistant always asks the employee for departure city as part of trip parsing.
- Q: How is the employee identified in this demo? → A: The employee enters their name when starting a conversation (simple prompt at beginning).
- Q: How does the manager interact with the approval in the web demo? → A: A separate "Manager View" tab/panel in the same web app showing pending approvals.
- Q: What does the stated budget cover? → A: Total trip cost — round-trip flights + all hotel nights combined.
- Q: What happens after the golden path completes (export delivered)? → A: Conversation resets after export — employee can start a new trip in the same session.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Golden-Path Trip Booking (Priority: P1)

An employee opens the chat and describes their upcoming business trip in natural language (destination, dates, budget, purpose). The assistant guides them through the full flow: flight selection → hotel selection → provisional calendar events → manager approval → reservation export.

**Why this priority**: This is the product's reason to exist. If this flow doesn't work flawlessly and intuitively, nothing else matters.

**Independent Test**: A tester opens the app cold, types a trip request, and completes the entire flow (flight → hotel → approval → export) without any instructions, documentation, or assistance.

**Acceptance Scenarios**:

1. **Given** an employee opens the chat, **When** they type "I have a workshop in Berlin from March 3 to March 5, I need flights and a hotel, budget around 800 euros", **Then** the assistant extracts destination (Berlin), dates (March 3–5), budget (€800), and purpose (workshop), asks for departure city if not stated, and proceeds to flight search once all required fields are known.

2. **Given** the assistant has parsed the trip request, **When** it searches for flights, **Then** it presents 3–5 flight options as selectable Adaptive Cards showing airline, departure/arrival times, price, and a concise reason each option was recommended (e.g., "Within budget, arrives morning of March 3").

3. **Given** flight options are displayed, **When** the employee clicks the "Select" button on one card, **Then** that flight is confirmed and the assistant proceeds to hotel search.

4. **Given** a flight is selected, **When** the assistant searches for hotels, **Then** it presents 3–5 hotel options as selectable Adaptive Cards showing name, price per night, distance to the workshop venue, star rating, and a reason it was recommended.

5. **Given** a hotel is selected, **When** the assistant creates provisional calendar events, **Then** it displays events for: outbound flight, hotel stay, workshop sessions, and return flight — with dates, times, and locations visible.

6. **Given** calendar events are shown, **When** the assistant sends an approval request, **Then** a summary card appears in the Manager View tab showing: employee name, destination, trip dates, selected flight details, selected hotel details, total cost, and Approve/Reject buttons. The employee chat indicates the request is pending manager approval.

7. **Given** the Manager receives the approval card, **When** they click "Approve", **Then** the trip is confirmed and the employee is notified of approval.

8. **Given** the trip is approved, **When** the assistant generates the reservation export, **Then** both CSV and JSON files are available for download containing: employee name, destination, trip dates, flight details (airline, flight numbers, times, price), hotel details (name, dates, price), and total cost.

---

### User Story 2 — Budget Awareness (Priority: P2)

The assistant tracks the running total (flight + hotel × nights) against the employee's stated budget. When options exceed the budget, it clearly flags the overage while still presenting the closest alternatives.

**Why this priority**: Budget compliance is a core value proposition for corporate travel. Without it, the assistant is a booking tool, not a business travel tool.

**Independent Test**: Request a trip with a tight budget (e.g., €400 for a 3-night stay in an expensive city). Verify the assistant flags over-budget options with clear messaging and still presents the best available choices.

**Acceptance Scenarios**:

1. **Given** an employee states a budget of €800, **When** flight + hotel total exceeds €800, **Then** the assistant clearly displays "Over budget by €X" alongside the option and highlights which options remain within budget.

2. **Given** all available options exceed the stated budget, **When** the assistant presents results, **Then** it explicitly informs the employee that no options fit the budget, shows the closest alternatives with their overage amounts, and suggests adjusting dates or budget.

3. **Given** the employee selects a flight, **When** hotel options are shown, **Then** each card displays remaining budget after the flight cost and whether the hotel fits within it.

---

### User Story 3 — Explainable Recommendations (Priority: P2)

Every flight and hotel option presented by the assistant includes a concise, human-readable explanation of why it was recommended — tied to the user's stated constraints.

**Why this priority**: Explainability builds trust and helps employees make informed decisions quickly. It also satisfies the constitutional principle of transparent AI reasoning.

**Independent Test**: Complete a booking and verify that every single flight card and hotel card displays a "why" reason tied to at least one user constraint (budget, dates, proximity, schedule).

**Acceptance Scenarios**:

1. **Given** the employee's constraints include a budget of €800 and arrival by March 3 morning, **When** flight options are displayed, **Then** each card shows a reason like "€120 — within budget, arrives 08:45 on March 3" or "€95 — cheapest option, arrives evening of March 2".

2. **Given** the employee's trip is for a workshop at a specific venue, **When** hotel options are displayed, **Then** proximity to the venue is a factor in recommendations and the distance is stated (e.g., "0.8 km from workshop venue").

---

### User Story 4 — Trip Preparation Checklist (Priority: P3)

After the trip is confirmed (approved), the assistant offers a short, context-aware packing and preparation checklist based on the destination, trip length, and purpose.

**Why this priority**: Nice-to-have convenience that adds polish to the experience but is not essential for the core booking flow.

**Independent Test**: Complete the full golden path through approval, then verify a contextual checklist is offered without requiring any additional user input.

**Acceptance Scenarios**:

1. **Given** the trip is approved and confirmed, **When** the assistant offers a checklist, **Then** the items are relevant to the destination (e.g., power adapter for international trips) and trip length (e.g., "pack for 3 days").

2. **Given** the checklist is offered, **When** the employee declines or ignores it, **Then** the conversation ends gracefully with no dead end.

---

### Edge Cases

- **Missing information**: If the employee's request omits required details (dates, destination, or budget), the assistant asks a specific clarifying question rather than failing.
- **No flights found**: The assistant informs the employee clearly ("No flights found for these dates") and suggests adjusting dates or destination.
- **No hotels found**: Same graceful handling as no flights — clear message with suggestions.
- **All options over budget**: The assistant presents the closest options with clear overage amounts and suggests adjustments.
- **Manager rejects the trip**: The employee is notified with the rejection reason. The booking is not finalized. The assistant offers to help re-plan with different parameters.
- **Manager is unavailable**: The approval request remains pending; the employee is informed that approval is awaiting the manager.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The assistant MUST parse natural-language trip requests to extract: departure city, destination, travel dates, budget, and purpose — using structured LLM tool/function calling. If departure city is not stated, the assistant MUST ask for it.
- **FR-002**: When required information is missing from the initial request, the assistant MUST ask a targeted clarifying question (not a generic error).
- **FR-003**: The assistant MUST present 3–5 flight options as selectable Adaptive Cards with: airline, departure/arrival times, price, and a recommendation reason.
- **FR-004**: The assistant MUST present 3–5 hotel options as selectable Adaptive Cards with: name, price per night, distance to venue, star rating, and a recommendation reason.
- **FR-005**: The assistant MUST track cumulative cost (round-trip flights + hotel nightly rate × number of nights) against the stated total trip budget and clearly indicate budget status on each option.
- **FR-006**: The assistant MUST create provisional calendar events (outbound flight, hotel stay, workshop, return flight) and display them to the employee.
- **FR-007**: The assistant MUST generate an approval request card showing the full trip summary (employee, destination, dates, flight, hotel, total cost) with Approve and Reject actions.
- **FR-008**: On approval, the assistant MUST generate a reservation export in both CSV and JSON formats containing: employee name, destination, trip dates, flight details (airline, flight numbers, departure/arrival times, price), hotel details (name, check-in/out dates, nightly rate, total price), and overall total cost.
- **FR-009**: On rejection, the assistant MUST notify the employee with the rejection reason and offer to re-plan the trip.
- **FR-010**: All assistant logic (intent parsing, tool selection, card building, orchestration) MUST reside in a platform-agnostic core layer with zero knowledge of the chat surface.
- **FR-011**: The chat surface (web app for this build) MUST be a thin adapter that translates between platform-specific I/O and the core's interfaces.
- **FR-012**: Flight and hotel data MUST come from mock providers hidden behind clean interfaces that mimic external travel APIs — enabling future replacement without changing callers.
- **FR-013**: The LLM MUST use structured tool/function calling to select which tool to invoke based on conversation state — never hard-coded string matching or regex parsing.
- **FR-014**: Every recommendation (flight or hotel) MUST include a human-readable explanation tied to the user's stated constraints.
- **FR-015**: The assistant MUST handle all error states (no results, over-budget, missing info, rejection) with clear, friendly messaging and never display raw errors or blank screens.

### Key Entities

- **Trip Request**: The employee's stated travel need — includes departure city, destination, dates, budget, purpose, and employee identity.
- **Flight Option**: A recommended flight itinerary — includes airline, flight number(s), departure/arrival airports, departure/arrival times, price, and recommendation reason.
- **Hotel Option**: A recommended hotel — includes name, location, distance to venue, nightly rate, star rating, and recommendation reason.
- **Provisional Calendar Event**: A time-blocked event representing a trip component (flight, hotel stay, workshop session).
- **Approval Request**: A summary of the planned trip sent to the manager for decision — includes all selections and total cost.
- **Reservation Export**: The final confirmed booking details in structured format (CSV and JSON) for downstream use by the trip sponsor.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time user can complete the entire golden-path flow (request → flight → hotel → approval → export) without any external help, documentation, or instructions.
- **SC-002**: The golden path runs end-to-end with zero crashes or dead-end states across 10 consecutive repeated runs.
- **SC-003**: Every flight recommendation and every hotel recommendation displays a clear, specific reason it was selected — tied to at least one user constraint.
- **SC-004**: The exported CSV and JSON both contain complete, correct reservation details matching the selections made during the flow.
- **SC-005**: Over-budget situations are handled with clear messaging showing the overage amount and suggesting alternatives — never with a raw error or empty state.
- **SC-006**: "No results found" situations (no flights or no hotels matching criteria) are handled with helpful messaging and suggestions — never with a blank screen.
- **SC-007**: Manager rejection results in a clear notification to the employee with the reason and an offer to re-plan — never a dead end.
- **SC-008**: Every step in the flow makes the next available action visually obvious (clear buttons, clear prompts) — no ambiguity about what to do next.

## Assumptions

- Users have a modern web browser with JavaScript enabled.
- The application is used by internal company employees on a corporate network or VPN — no public-facing access control is needed for the demo.
- Employee identity is established by a simple name prompt at the start of the conversation (no authentication infrastructure). This name is used in the approval card and reservation export.
- Calendar events are provisional/mock for this build — real Microsoft Graph calendar integration is out of scope but the interface boundary is maintained.
- Flight and hotel data are mock/seeded but realistic — no real booking or payment occurs.
- The manager role is accessed via a dedicated "Manager View" tab/panel within the same web app, showing pending approval requests with Approve/Reject actions.
- A single LLM provider is used for the demo (specific provider chosen during planning).
- The assistant handles one trip request at a time per conversation — concurrent multi-trip planning within a single session is out of scope.
- After the golden path completes (reservation export delivered), the conversation state resets and the employee can immediately start a new trip request in the same session.
- Real Microsoft Teams deployment, Azure Bot registration, and Microsoft Graph integration are explicitly out of scope but the architecture accommodates them behind adapter/interface boundaries.
