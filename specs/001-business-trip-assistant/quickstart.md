# Quickstart: Business Trip Assistant

**Feature**: 001-business-trip-assistant | **Date**: 2026-06-30

## Prerequisites

- Node.js 20 LTS installed
- npm or pnpm package manager
- (Optional) OpenAI API key for real LLM responses — app works without one using deterministic mock LLM

## Setup

```bash
# Clone and install
cd my-project-4
npm install

# Configure environment (optional — mock LLM works without API key)
cp .env.example .env
# Edit .env to add OPENAI_API_KEY if desired

# Start development server
npm run dev
```

App runs at `http://localhost:3000`.

## Golden-Path Demo Script (P1 Validation)

This script validates the full end-to-end flow. It MUST complete without errors across repeated runs.

### Step 1: Employee enters name

1. Open `http://localhost:3000`
2. The app prompts for your name
3. Type: `Anna Mueller`

**Expected**: Chat interface appears with a greeting and prompt to describe your trip.

### Step 2: Employee describes trip

Type in the chat:
> I have a workshop in Berlin from March 3 to March 5, I need flights and a hotel, budget around 800 euros.

**Expected**: The assistant asks for departure city (since not stated).

### Step 3: Employee provides departure city

Type:
> Vienna

**Expected**: The assistant confirms it understood the trip (Vienna → Berlin, March 3–5, €800 budget, workshop) and presents 3–5 flight option cards.

### Step 4: Review and select flight

**Expected on each flight card**:
- Airline name and flight number
- Departure/arrival times
- Round-trip price
- A "reason" explaining why recommended (e.g., "Within budget, direct flight, arrives morning of March 3")
- Budget indicator (within/over)
- "Select" button

Click "Select" on the preferred flight.

**Expected**: Flight is confirmed. Assistant searches for hotels and presents 3–5 hotel option cards.

### Step 5: Review and select hotel

**Expected on each hotel card**:
- Hotel name and star rating
- Price per night and total
- Distance to venue
- A "reason" explaining recommendation
- Remaining budget indicator
- "Select" button

Click "Select" on the preferred hotel.

**Expected**: Hotel is confirmed. Assistant creates provisional calendar events and displays them.

### Step 6: Review calendar events

**Expected**: A card showing events for:
- Outbound flight (date, time, route)
- Hotel stay (check-in/out dates)
- Workshop sessions (dates)
- Return flight (date, time, route)

A "Looks good, submit for approval" button is shown.

Click the confirmation button.

**Expected**: "Submitted for manager approval. Waiting for decision..." message appears.

### Step 7: Manager approves (Manager View)

1. Click the "Manager View" tab/panel in the app
2. See the pending approval card with full trip summary
3. Verify: employee name, destination, dates, flight, hotel, total cost, budget status
4. Click "Approve"

**Expected**: Approval confirmed. Switch back to employee chat.

### Step 8: Export reservation

**Expected**: Employee chat shows "Trip approved!" message with an export card offering:
- "Download JSON" button
- "Download CSV" button

Click both buttons and verify downloads.

**Expected JSON file contains**: employeeName, destination, departureCity, tripDates, flight details (airline, flight numbers, times, price), hotel details (name, dates, rate, price), totalCost, approvedBy, approvedAt.

**Expected CSV file contains**: Same fields as JSON in a single row with headers.

### Step 9: Verify session reset

**Expected**: After export delivery, the conversation resets. Employee can type a new trip request and start the flow again.

## Edge Case Validation

### Missing information

Type: `I need to go to Paris`

**Expected**: Assistant asks clarifying questions for dates, budget, and departure city.

### No flights found

Configure mock provider to return empty results for a specific route (or use an unsupported city).

**Expected**: "No flights found for these dates" message with suggestions to adjust.

### All options over budget

Type: `Budget 50 euros` with a realistic destination.

**Expected**: Cards display with clear "Over budget by €X" flags. Message suggests adjusting budget or dates.

### Manager rejection

In Step 7, click "Reject" instead of "Approve" and provide a reason.

**Expected**: Employee receives rejection notification with reason. Assistant offers to re-plan with different parameters. No dead end.

## Validation Checklist

- [ ] Golden path completes end-to-end (Steps 1–9) without errors
- [ ] Every flight card shows a recommendation reason
- [ ] Every hotel card shows a recommendation reason
- [ ] Budget tracking shows remaining budget on hotel cards
- [ ] Export JSON is valid and contains all required fields
- [ ] Export CSV is valid and contains all required fields
- [ ] App works without OPENAI_API_KEY (mock LLM fallback)
- [ ] Missing info triggers clarifying questions (not errors)
- [ ] Manager rejection notifies employee with reason
- [ ] Session resets after export and new trip can begin
