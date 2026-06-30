# Contract: LLM Tool Schemas

**Feature**: 001-business-trip-assistant | **Date**: 2026-06-30

These are the structured tool/function definitions exposed to the LLM for tool calling. The LLM selects which tool to invoke based on conversation context — never hard-coded logic.

## Tool: `search_flights`

**Description**: Search for available flights between two cities on given dates. Returns 3–5 recommended options with reasons.

**Parameters**:
```json
{
  "type": "object",
  "properties": {
    "origin": { "type": "string", "description": "Departure city" },
    "destination": { "type": "string", "description": "Arrival city" },
    "departureDate": { "type": "string", "format": "date", "description": "Outbound date (YYYY-MM-DD)" },
    "returnDate": { "type": "string", "format": "date", "description": "Return date (YYYY-MM-DD)" },
    "budget": { "type": "number", "description": "Total trip budget in EUR (flights + hotel)" },
    "purpose": { "type": "string", "description": "Trip purpose for context" }
  },
  "required": ["origin", "destination", "departureDate", "returnDate", "budget"]
}
```

**Returns**: Array of FlightOption objects (3–5 recommended, scored and sorted).

---

## Tool: `search_hotels`

**Description**: Search for hotels in the destination city near the event venue. Returns 3–5 recommended options with reasons.

**Parameters**:
```json
{
  "type": "object",
  "properties": {
    "destination": { "type": "string", "description": "City to search hotels in" },
    "checkInDate": { "type": "string", "format": "date", "description": "Check-in date (YYYY-MM-DD)" },
    "checkOutDate": { "type": "string", "format": "date", "description": "Check-out date (YYYY-MM-DD)" },
    "remainingBudget": { "type": "number", "description": "Budget remaining after flight selection (EUR)" },
    "venueName": { "type": "string", "description": "Name or address of event venue for proximity scoring" }
  },
  "required": ["destination", "checkInDate", "checkOutDate", "remainingBudget"]
}
```

**Returns**: Array of HotelOption objects (3–5 recommended, scored and sorted).

---

## Tool: `create_calendar_events`

**Description**: Create provisional calendar events for the confirmed trip components (flights, hotel stay, workshop).

**Parameters**:
```json
{
  "type": "object",
  "properties": {
    "tripId": { "type": "string", "description": "Trip identifier" },
    "outboundFlight": { "type": "object", "description": "Selected outbound flight details" },
    "returnFlight": { "type": "object", "description": "Selected return flight details" },
    "hotel": { "type": "object", "description": "Selected hotel details" },
    "purpose": { "type": "string", "description": "Event/workshop name" },
    "destination": { "type": "string", "description": "Trip destination city" }
  },
  "required": ["tripId", "outboundFlight", "returnFlight", "hotel", "purpose", "destination"]
}
```

**Returns**: Array of CalendarEvent objects.

---

## Tool: `submit_approval`

**Description**: Submit the trip for manager approval. Creates an approval request visible in the Manager View.

**Parameters**:
```json
{
  "type": "object",
  "properties": {
    "tripId": { "type": "string", "description": "Trip identifier" },
    "employeeName": { "type": "string", "description": "Requesting employee" },
    "destination": { "type": "string", "description": "Trip destination" },
    "dates": {
      "type": "object",
      "properties": {
        "departure": { "type": "string", "format": "date" },
        "return": { "type": "string", "format": "date" }
      }
    },
    "selectedFlight": { "type": "object", "description": "Confirmed flight selection" },
    "selectedHotel": { "type": "object", "description": "Confirmed hotel selection" },
    "totalCost": { "type": "number", "description": "Total trip cost in EUR" },
    "budget": { "type": "number", "description": "Originally stated budget in EUR" }
  },
  "required": ["tripId", "employeeName", "destination", "dates", "selectedFlight", "selectedHotel", "totalCost", "budget"]
}
```

**Returns**: ApprovalRequest object with status "pending".

---

## Tool: `generate_export`

**Description**: Generate the reservation export (CSV and JSON) for a confirmed/approved trip. Called after manager approval.

**Parameters**:
```json
{
  "type": "object",
  "properties": {
    "tripId": { "type": "string", "description": "Trip identifier" }
  },
  "required": ["tripId"]
}
```

**Returns**: Object with `jsonUrl` and `csvUrl` download links for the export files.

---

## Tool Invocation Contract

The LLM MUST:
1. Only call tools from the schemas above
2. Provide all `required` parameters
3. Never fabricate tool results — always wait for actual tool execution
4. Use tool results to compose the next assistant message (including card payloads)

The core orchestrator MUST:
1. Validate tool call parameters against the schema (Zod)
2. Execute the appropriate provider implementation
3. Return structured results to the LLM
4. Build card payloads from tool results for UI rendering
