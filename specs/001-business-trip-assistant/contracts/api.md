# API Contract: Chat Endpoint

**Feature**: 001-business-trip-assistant | **Date**: 2026-06-30

The web adapter exposes a single streaming chat endpoint that bridges the Next.js frontend to the platform-agnostic core.

## `POST /api/chat`

The primary conversational endpoint. Accepts user messages, invokes core orchestration (LLM + tools), and returns a streaming response with assistant messages and card payloads.

### Request

```json
{
  "messages": [
    { "role": "user", "content": "I need a trip to Berlin..." },
    { "role": "assistant", "content": "...", "toolInvocations": [...] }
  ],
  "sessionId": "uuid-v4-string"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| messages | Message[] | Yes | Full conversation history (Vercel AI SDK format) |
| sessionId | string | Yes | Client-generated UUID identifying the session |

### Response

**Content-Type**: `text/event-stream` (Vercel AI SDK data stream format)

The response is a streaming data stream containing:
- Text chunks (assistant messages)
- Tool call invocations (structured tool calls made by the LLM)
- Tool results (data returned by tools, including card payloads)

**Card payloads** are returned as tool results with a `cards` field containing the card model array.

### Error Responses

| Status | Condition | Body |
|--------|-----------|------|
| 400 | Missing sessionId or messages | `{ "error": "sessionId and messages are required" }` |
| 500 | LLM provider error (and no fallback) | `{ "error": "Assistant temporarily unavailable" }` |

---

## `GET /api/approvals`

Returns pending approval requests for the Manager View.

### Request

No body. Query parameters:

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| status | string | No | Filter by status: "pending", "approved", "rejected". Defaults to "pending". |

### Response

```json
{
  "approvals": [
    {
      "id": "approval-uuid",
      "tripId": "trip-uuid",
      "employeeName": "Anna Mueller",
      "destination": "Berlin",
      "dates": { "departure": "2026-03-03", "return": "2026-03-05" },
      "selectedFlight": {
        "outbound": { "airline": "Lufthansa", "flightNumber": "LH1234", "price": 145 },
        "return": { "airline": "Lufthansa", "flightNumber": "LH1235", "price": 155 }
      },
      "selectedHotel": { "name": "Hotel Berlin Central", "totalPrice": 320 },
      "totalCost": 620,
      "budget": 800,
      "status": "pending"
    }
  ]
}
```

---

## `POST /api/approvals/:id/decide`

Manager submits an approval or rejection decision.

### Request

```json
{
  "decision": "approved",
  "reason": null
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| decision | "approved" \| "rejected" | Yes | Manager's decision |
| reason | string \| null | No (required if rejected) | Rejection reason |

### Response

```json
{
  "success": true,
  "approval": { "id": "...", "status": "approved", "decidedAt": "2026-03-02T14:30:00Z" }
}
```

### Error Responses

| Status | Condition | Body |
|--------|-----------|------|
| 404 | Approval ID not found | `{ "error": "Approval not found" }` |
| 400 | Missing decision field | `{ "error": "decision is required" }` |
| 409 | Approval already decided | `{ "error": "Approval already decided" }` |

---

## `GET /api/export/:tripId`

Download the reservation export for an approved trip.

### Request

Query parameters:

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| format | "json" \| "csv" | Yes | Export format |

### Response

**format=json**:
- Content-Type: `application/json`
- Content-Disposition: `attachment; filename="reservation-{tripId}.json"`

```json
{
  "employeeName": "Anna Mueller",
  "destination": "Berlin",
  "departureCity": "Vienna",
  "tripDates": { "departure": "2026-03-03", "return": "2026-03-05" },
  "flight": {
    "airline": "Lufthansa",
    "flightNumbers": ["LH1234", "LH1235"],
    "outbound": { "departure": "2026-03-03T07:00:00Z", "arrival": "2026-03-03T08:30:00Z" },
    "return": { "departure": "2026-03-05T18:00:00Z", "arrival": "2026-03-05T19:30:00Z" },
    "totalPrice": 300
  },
  "hotel": {
    "name": "Hotel Berlin Central",
    "checkIn": "2026-03-03",
    "checkOut": "2026-03-05",
    "nightlyRate": 160,
    "totalPrice": 320
  },
  "totalCost": 620,
  "approvedBy": "Manager",
  "approvedAt": "2026-03-02T14:30:00Z"
}
```

**format=csv**:
- Content-Type: `text/csv`
- Content-Disposition: `attachment; filename="reservation-{tripId}.csv"`

```csv
Employee,Destination,Departure City,Departure Date,Return Date,Airline,Flight Numbers,Outbound Departure,Outbound Arrival,Return Departure,Return Arrival,Flight Total,Hotel Name,Check-in,Check-out,Nightly Rate,Hotel Total,Grand Total,Approved By,Approved At
Anna Mueller,Berlin,Vienna,2026-03-03,2026-03-05,Lufthansa,"LH1234,LH1235",2026-03-03T07:00:00Z,2026-03-03T08:30:00Z,2026-03-05T18:00:00Z,2026-03-05T19:30:00Z,300,Hotel Berlin Central,2026-03-03,2026-03-05,160,320,620,Manager,2026-03-02T14:30:00Z
```

### Error Responses

| Status | Condition | Body |
|--------|-----------|------|
| 404 | Trip not found | `{ "error": "Trip not found" }` |
| 403 | Trip not yet approved | `{ "error": "Export available only for approved trips" }` |
| 400 | Invalid format param | `{ "error": "format must be 'json' or 'csv'" }` |
