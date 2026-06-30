import { CalendarEvent } from '@/core/state/types';

export interface CalendarEventParams {
  tripId: string;
  outboundFlight: { departureTime: string; arrivalTime: string; origin: string; destination: string; flightNumber: string };
  returnFlight: { departureTime: string; arrivalTime: string; origin: string; destination: string; flightNumber: string };
  hotel: { name: string; checkIn: string; checkOut: string };
  purpose: string;
  destination: string;
}

export interface CalendarProvider {
  createEvents(params: CalendarEventParams): Promise<CalendarEvent[]>;
}
