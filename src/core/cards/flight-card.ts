import { FlightOption } from '@/core/state/types';
import { FlightOptionsCard } from './types';

export function buildFlightOptionsCard(
  outbound: FlightOption[],
  returnFlights: FlightOption[],
  tripSummary: string,
  budget: number
): FlightOptionsCard {
  return {
    type: 'flight-options',
    title: '✈️ Flight Options',
    body: {
      tripSummary,
      budget,
      outboundOptions: outbound.map(f => ({
        id: f.id,
        airline: f.airline,
        flightNumber: f.flightNumber,
        departureTime: f.departureTime,
        arrivalTime: f.arrivalTime,
        duration: f.duration,
        price: f.price,
        stops: f.stops,
        reason: f.reason,
      })),
      returnOptions: returnFlights.map(f => ({
        id: f.id,
        airline: f.airline,
        flightNumber: f.flightNumber,
        departureTime: f.departureTime,
        arrivalTime: f.arrivalTime,
        duration: f.duration,
        price: f.price,
        stops: f.stops,
        reason: f.reason,
      })),
    },
    actions: [
      ...outbound.map(f => ({ id: f.id, label: 'Select', type: 'select' as const, value: f.id })),
    ],
  };
}
