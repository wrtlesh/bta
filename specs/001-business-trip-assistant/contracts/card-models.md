# Contract: Card Models

**Feature**: 001-business-trip-assistant | **Date**: 2026-06-30

Card models produced by `core/cards/` are platform-agnostic JSON structures. The web adapter renders them as React components; a future Teams adapter would render them as Adaptive Cards JSON.

## Base Card Structure

```typescript
interface CardModel {
  type: "flight-options" | "hotel-options" | "calendar-events" | "approval-request" | "approval-result" | "export-ready" | "budget-warning" | "error";
  title: string;
  body: Record<string, unknown>;  // Type-specific payload
  actions?: CardAction[];
}

interface CardAction {
  id: string;
  label: string;
  type: "select" | "confirm" | "download" | "link";
  value: string;  // Action payload (e.g., flight ID, download URL)
}
```

## Flight Options Card

```typescript
interface FlightOptionsCard extends CardModel {
  type: "flight-options";
  body: {
    tripSummary: string;  // e.g., "Vienna → Berlin, March 3–5"
    budget: number;
    options: Array<{
      id: string;
      airline: string;
      flightNumber: string;
      outbound: { departure: string; arrival: string; time: string };
      returnLeg: { departure: string; arrival: string; time: string };
      totalPrice: number;
      stops: number;
      reason: string;  // Explainability: why recommended
      withinBudget: boolean;
      overBudgetBy?: number;
    }>;
  };
  actions: Array<{ id: string; label: "Select"; type: "select"; value: string }>;
}
```

## Hotel Options Card

```typescript
interface HotelOptionsCard extends CardModel {
  type: "hotel-options";
  body: {
    destination: string;
    nights: number;
    remainingBudget: number;
    options: Array<{
      id: string;
      name: string;
      starRating: number;
      pricePerNight: number;
      totalPrice: number;
      distanceToVenue: number;  // km
      reason: string;  // Explainability
      withinBudget: boolean;
      overBudgetBy?: number;
    }>;
  };
  actions: Array<{ id: string; label: "Select"; type: "select"; value: string }>;
}
```

## Calendar Events Card

```typescript
interface CalendarEventsCard extends CardModel {
  type: "calendar-events";
  body: {
    events: Array<{
      title: string;
      type: "flight" | "hotel" | "workshop" | "return_flight";
      date: string;
      time: string;
      location?: string;
    }>;
  };
  actions: [{ id: "confirm"; label: "Looks good, submit for approval"; type: "confirm"; value: "confirm" }];
}
```

## Approval Request Card (Manager View)

```typescript
interface ApprovalRequestCard extends CardModel {
  type: "approval-request";
  body: {
    employeeName: string;
    destination: string;
    dates: { departure: string; return: string };
    flight: { airline: string; flightNumbers: string[]; totalPrice: number };
    hotel: { name: string; nights: number; totalPrice: number };
    totalCost: number;
    budget: number;
    withinBudget: boolean;
  };
  actions: [
    { id: "approve"; label: "Approve"; type: "confirm"; value: "approved" },
    { id: "reject"; label: "Reject"; type: "confirm"; value: "rejected" }
  ];
}
```

## Approval Result Card (Employee View)

```typescript
interface ApprovalResultCard extends CardModel {
  type: "approval-result";
  body: {
    status: "approved" | "rejected";
    reason?: string;  // Present only if rejected
    message: string;  // Human-friendly summary
  };
}
```

## Export Ready Card

```typescript
interface ExportReadyCard extends CardModel {
  type: "export-ready";
  body: {
    message: string;
    tripSummary: string;
    totalCost: number;
  };
  actions: [
    { id: "download-json"; label: "Download JSON"; type: "download"; value: string },
    { id: "download-csv"; label: "Download CSV"; type: "download"; value: string }
  ];
}
```

## Budget Warning Card

```typescript
interface BudgetWarningCard extends CardModel {
  type: "budget-warning";
  body: {
    message: string;  // e.g., "All options exceed your budget of €800"
    overageRange: { min: number; max: number };
    suggestion: string;  // e.g., "Consider adjusting your dates or increasing budget"
  };
}
```

## Error Card

```typescript
interface ErrorCard extends CardModel {
  type: "error";
  body: {
    message: string;  // User-friendly error message
    suggestion: string;  // Next step suggestion
    retryable: boolean;
  };
}
```
