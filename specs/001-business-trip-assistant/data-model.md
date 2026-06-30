# Data Model: Business Trip Assistant

**Feature**: 001-business-trip-assistant | **Date**: 2026-06-30

## Entities

### TripRequest

The employee's stated travel need, extracted from natural language.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | string (UUID) | Yes | Unique trip identifier |
| employeeName | string | Yes | Name entered at conversation start |
| departureCity | string | Yes | Origin city (asked by assistant) |
| destination | string | Yes | Target city |
| departureDate | Date | Yes | Outbound travel date |
| returnDate | Date | Yes | Return travel date |
| budget | number | Yes | Total trip budget in EUR |
| currency | string | Yes | Always "EUR" for this build |
| purpose | string | Yes | Trip purpose (e.g., "workshop") |
| venueName | string | No | Specific venue name if stated |

**Validation rules**:
- departureDate must be before returnDate
- budget must be > 0
- departureCity ≠ destination

---

### FlightOption

A recommended flight itinerary returned by the flight provider.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | string | Yes | Unique flight option ID |
| airline | string | Yes | Carrier name |
| flightNumber | string | Yes | Flight number (e.g., "LH1234") |
| origin | string | Yes | Departure airport/city |
| destination | string | Yes | Arrival airport/city |
| departureTime | DateTime | Yes | Departure date and time |
| arrivalTime | DateTime | Yes | Arrival date and time |
| duration | number | Yes | Duration in minutes |
| stops | number | Yes | Number of stops (0 = direct) |
| price | number | Yes | Price in EUR |
| direction | "outbound" \| "return" | Yes | Leg direction |
| reason | string | Yes | Recommendation explanation |

**Note**: A round-trip is represented as two FlightOptions (outbound + return) bundled together in the UI.

---

### HotelOption

A recommended hotel returned by the hotel provider.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | string | Yes | Unique hotel option ID |
| name | string | Yes | Hotel name |
| starRating | number (1–5) | Yes | Star classification |
| pricePerNight | number | Yes | Nightly rate in EUR |
| totalPrice | number | Yes | pricePerNight × nights |
| distanceToVenue | number | Yes | Distance to venue in km |
| address | string | Yes | Hotel street address |
| amenities | string[] | No | Available amenities |
| reason | string | Yes | Recommendation explanation |

**Derived**: `totalPrice = pricePerNight × numberOfNights`

---

### CalendarEvent

A provisional time-blocked event for a trip component.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | string | Yes | Unique event ID |
| title | string | Yes | Event title (e.g., "Flight LH1234 → Berlin") |
| type | "flight" \| "hotel" \| "workshop" \| "return_flight" | Yes | Event category |
| startTime | DateTime | Yes | Event start |
| endTime | DateTime | Yes | Event end |
| location | string | No | Location or venue |
| description | string | No | Additional details |

---

### ApprovalRequest

A trip summary sent to the manager for decision.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | string | Yes | Unique approval ID |
| tripId | string | Yes | References TripRequest.id |
| employeeName | string | Yes | Who is requesting |
| destination | string | Yes | Trip destination |
| dates | { departure: Date, return: Date } | Yes | Trip dates |
| selectedFlight | { outbound: FlightOption, return: FlightOption } | Yes | Chosen flights |
| selectedHotel | HotelOption | Yes | Chosen hotel |
| totalCost | number | Yes | Flight cost + hotel total |
| budget | number | Yes | Originally stated budget |
| status | "pending" \| "approved" \| "rejected" | Yes | Current decision state |
| rejectionReason | string | No | Manager's reason if rejected |
| decidedAt | DateTime | No | When decision was made |

**State transitions**: `pending` → `approved` OR `pending` → `rejected` (terminal states)

---

### ReservationExport

The final confirmed booking data in structured format.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| employeeName | string | Yes | Employee name |
| destination | string | Yes | Trip destination |
| departureCity | string | Yes | Origin city |
| tripDates | { departure: Date, return: Date } | Yes | Travel dates |
| flight | { airline, flightNumbers: string[], departureTimes, arrivalTimes, totalPrice } | Yes | Full flight details |
| hotel | { name, checkIn: Date, checkOut: Date, nightlyRate, totalPrice } | Yes | Full hotel details |
| totalCost | number | Yes | Grand total |
| approvedBy | string | Yes | Manager identifier |
| approvedAt | DateTime | Yes | Approval timestamp |

**Output formats**: CSV and JSON, both containing identical data.

---

### SessionState (State Machine)

Tracks the conversation stage and accumulated selections.

| Field | Type | Description |
|-------|------|-------------|
| sessionId | string | Unique session identifier |
| stage | ConversationStage | Current step in the flow |
| tripRequest | TripRequest \| null | Parsed trip parameters |
| flightOptions | FlightOption[] | Last presented flight options |
| selectedFlight | { outbound: FlightOption, return: FlightOption } \| null | Confirmed flight |
| hotelOptions | HotelOption[] | Last presented hotel options |
| selectedHotel | HotelOption \| null | Confirmed hotel |
| calendarEvents | CalendarEvent[] | Generated calendar events |
| approvalRequest | ApprovalRequest \| null | Pending/decided approval |
| exportData | ReservationExport \| null | Generated export |

**ConversationStage enum**:
```
greeting → trip_parsing → flight_search → flight_selection →
hotel_search → hotel_selection → calendar_creation →
approval_pending → approval_decided → export_generated → completed
```

**Transitions**:
- `greeting` → `trip_parsing` (employee sends first message)
- `trip_parsing` → `trip_parsing` (clarifying questions loop)
- `trip_parsing` → `flight_search` (all required fields extracted)
- `flight_search` → `flight_selection` (options presented)
- `flight_selection` → `hotel_search` (flight selected)
- `hotel_search` → `hotel_selection` (options presented)
- `hotel_selection` → `calendar_creation` (hotel selected)
- `calendar_creation` → `approval_pending` (events created, request sent)
- `approval_pending` → `approval_decided` (manager acts)
- `approval_decided` → `export_generated` (if approved)
- `approval_decided` → `trip_parsing` (if rejected, re-plan)
- `export_generated` → `completed` (export delivered)
- `completed` → `greeting` (session reset)

## Relationships

```mermaid
erDiagram
    TripRequest ||--o{ FlightOption : "presented options"
    TripRequest ||--o{ HotelOption : "presented options"
    TripRequest ||--|| ApprovalRequest : "summarizes"
    ApprovalRequest ||--|| ReservationExport : "generates on approval"
    SessionState ||--|| TripRequest : "tracks"
    SessionState ||--o{ CalendarEvent : "contains"
```
