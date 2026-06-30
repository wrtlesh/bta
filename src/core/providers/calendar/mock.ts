import { CalendarEvent } from '@/core/state/types';
import { CalendarProvider, CalendarEventParams } from './interface';

export class MockCalendarProvider implements CalendarProvider {
  async createEvents(params: CalendarEventParams): Promise<CalendarEvent[]> {
    const events: CalendarEvent[] = [
      {
        id: `cal-${params.tripId}-1`,
        title: `✈️ Flight ${params.outboundFlight.flightNumber} → ${params.destination}`,
        type: 'flight',
        startTime: params.outboundFlight.departureTime,
        endTime: params.outboundFlight.arrivalTime,
        location: `${params.outboundFlight.origin} → ${params.outboundFlight.destination}`,
      },
      {
        id: `cal-${params.tripId}-2`,
        title: `🏨 ${params.hotel.name}`,
        type: 'hotel',
        startTime: `${params.hotel.checkIn}T14:00:00Z`,
        endTime: `${params.hotel.checkOut}T11:00:00Z`,
        location: params.destination,
      },
      {
        id: `cal-${params.tripId}-3`,
        title: `📋 ${params.purpose}`,
        type: 'workshop',
        startTime: `${params.hotel.checkIn}T09:00:00Z`,
        endTime: `${params.hotel.checkOut}T17:00:00Z`,
        location: params.destination,
      },
      {
        id: `cal-${params.tripId}-4`,
        title: `✈️ Flight ${params.returnFlight.flightNumber} → Home`,
        type: 'return_flight',
        startTime: params.returnFlight.departureTime,
        endTime: params.returnFlight.arrivalTime,
        location: `${params.returnFlight.origin} → ${params.returnFlight.destination}`,
      },
    ];

    return events;
  }
}
