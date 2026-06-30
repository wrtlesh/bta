// Core types for the Business Trip Assistant
// All shared TypeScript types used across core modules

export type ConversationStage =
  | 'greeting'
  | 'trip_parsing'
  | 'flight_search'
  | 'flight_selection'
  | 'hotel_search'
  | 'hotel_selection'
  | 'calendar_creation'
  | 'approval_pending'
  | 'approval_decided'
  | 'export_generated'
  | 'completed';

export interface TripRequest {
  id: string;
  employeeName: string;
  departureCity: string;
  destination: string;
  departureDate: string; // YYYY-MM-DD
  returnDate: string;    // YYYY-MM-DD
  budget: number;        // EUR
  currency: string;
  purpose: string;
  venueName?: string;
}

export interface FlightOption {
  id: string;
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string; // ISO datetime
  arrivalTime: string;   // ISO datetime
  duration: number;      // minutes
  stops: number;
  price: number;         // EUR
  direction: 'outbound' | 'return';
  reason: string;
}

export interface HotelOption {
  id: string;
  name: string;
  starRating: number;
  pricePerNight: number;
  totalPrice: number;
  distanceToVenue: number; // km
  address: string;
  amenities: string[];
  reason: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  type: 'flight' | 'hotel' | 'workshop' | 'return_flight';
  startTime: string;
  endTime: string;
  location?: string;
  description?: string;
}

export interface ApprovalRequest {
  id: string;
  tripId: string;
  employeeName: string;
  destination: string;
  dates: { departure: string; return: string };
  selectedFlight: { outbound: FlightOption; return: FlightOption };
  selectedHotel: HotelOption;
  totalCost: number;
  budget: number;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  decidedAt?: string;
}

export interface ReservationExport {
  employeeName: string;
  destination: string;
  departureCity: string;
  tripDates: { departure: string; return: string };
  flight: {
    airline: string;
    flightNumbers: string[];
    outbound: { departure: string; arrival: string };
    return: { departure: string; arrival: string };
    totalPrice: number;
  };
  hotel: {
    name: string;
    checkIn: string;
    checkOut: string;
    nightlyRate: number;
    totalPrice: number;
  };
  totalCost: number;
  approvedBy: string;
  approvedAt: string;
}

export interface SessionState {
  sessionId: string;
  stage: ConversationStage;
  employeeName: string | null;
  tripRequest: TripRequest | null;
  flightOptions: FlightOption[];
  selectedFlight: { outbound: FlightOption; return: FlightOption } | null;
  hotelOptions: HotelOption[];
  selectedHotel: HotelOption | null;
  calendarEvents: CalendarEvent[];
  approvalRequest: ApprovalRequest | null;
  exportData: ReservationExport | null;
}
