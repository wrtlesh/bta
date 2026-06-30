// Platform-agnostic card model types
// Adapters render these as React components (web) or Adaptive Cards JSON (Teams)

export interface CardAction {
  id: string;
  label: string;
  type: 'select' | 'confirm' | 'download' | 'link';
  value: string;
}

export type CardType =
  | 'flight-options'
  | 'hotel-options'
  | 'calendar-events'
  | 'approval-request'
  | 'approval-result'
  | 'export-ready'
  | 'budget-warning'
  | 'error';

export interface CardModel {
  type: CardType;
  title: string;
  body: Record<string, unknown>;
  actions?: CardAction[];
}

export interface FlightOptionsCard extends CardModel {
  type: 'flight-options';
  body: {
    tripSummary: string;
    budget: number;
    outboundOptions: Array<{
      id: string;
      airline: string;
      flightNumber: string;
      departureTime: string;
      arrivalTime: string;
      duration: number;
      price: number;
      stops: number;
      reason: string;
    }>;
    returnOptions: Array<{
      id: string;
      airline: string;
      flightNumber: string;
      departureTime: string;
      arrivalTime: string;
      duration: number;
      price: number;
      stops: number;
      reason: string;
    }>;
  };
}

export interface HotelOptionsCard extends CardModel {
  type: 'hotel-options';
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
      distanceToVenue: number;
      reason: string;
    }>;
  };
}

export interface CalendarEventsCard extends CardModel {
  type: 'calendar-events';
  body: {
    events: Array<{
      title: string;
      type: string;
      startTime: string;
      endTime: string;
      location?: string;
    }>;
  };
}

export interface ApprovalRequestCard extends CardModel {
  type: 'approval-request';
  body: {
    employeeName: string;
    destination: string;
    dates: { departure: string; return: string };
    flight: { airline: string; flightNumbers: string[]; totalPrice: number };
    hotel: { name: string; nights: number; totalPrice: number };
    totalCost: number;
    budget: number;
  };
}

export interface ApprovalResultCard extends CardModel {
  type: 'approval-result';
  body: {
    status: 'approved' | 'rejected';
    reason?: string;
    message: string;
  };
}

export interface ExportReadyCard extends CardModel {
  type: 'export-ready';
  body: {
    message: string;
    tripSummary: string;
    totalCost: number;
    tripId: string;
    flight: {
      airline: string;
      outbound: string;
      return: string;
      totalPrice: number;
    };
    hotel: {
      name: string;
      nights: number;
      pricePerNight: number;
      totalPrice: number;
    };
  };
}
