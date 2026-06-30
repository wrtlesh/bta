// Realistic seeded flight data for demo purposes
import { FlightOption } from '@/core/state/types';

// Seed flights for common European routes
// 5 varied itineraries per direction: different airlines, times, durations, prices
const FLIGHT_POOL: Omit<FlightOption, 'reason'>[] = [
  // --- Vienna → Berlin (outbound) ---
  // 1. Premium early-morning direct (Austrian Airlines flagship)
  { id: 'fl-001', airline: 'Austrian Airlines', flightNumber: 'OS 201', origin: 'Vienna', destination: 'Berlin', departureTime: '2026-03-03T06:30:00Z', arrivalTime: '2026-03-03T08:15:00Z', duration: 105, stops: 0, price: 189, direction: 'outbound' },
  // 2. Mid-morning direct (Lufthansa, slightly pricier)
  { id: 'fl-002', airline: 'Lufthansa', flightNumber: 'LH 1237', origin: 'Vienna', destination: 'Berlin', departureTime: '2026-03-03T08:45:00Z', arrivalTime: '2026-03-03T10:30:00Z', duration: 105, stops: 0, price: 168, direction: 'outbound' },
  // 3. Budget option with one stop via Frankfurt (longer duration, cheapest)
  { id: 'fl-003', airline: 'Eurowings', flightNumber: 'EW 9544', origin: 'Vienna', destination: 'Berlin', departureTime: '2026-03-03T07:00:00Z', arrivalTime: '2026-03-03T10:40:00Z', duration: 220, stops: 1, price: 79, direction: 'outbound' },
  // 4. Ultra-low-cost direct (Ryanair, midday, no frills)
  { id: 'fl-004', airline: 'Ryanair', flightNumber: 'FR 7301', origin: 'Vienna', destination: 'Berlin', departureTime: '2026-03-03T12:20:00Z', arrivalTime: '2026-03-03T14:05:00Z', duration: 105, stops: 0, price: 62, direction: 'outbound' },
  // 5. Afternoon direct (easyJet, good price-performance)
  { id: 'fl-005', airline: 'easyJet', flightNumber: 'U2 4590', origin: 'Vienna', destination: 'Berlin', departureTime: '2026-03-03T15:10:00Z', arrivalTime: '2026-03-03T16:55:00Z', duration: 105, stops: 0, price: 94, direction: 'outbound' },

  // --- Berlin → Vienna (return) ---
  // 1. Late-afternoon direct (Austrian Airlines, classic business time)
  { id: 'fl-101', airline: 'Austrian Airlines', flightNumber: 'OS 202', origin: 'Berlin', destination: 'Vienna', departureTime: '2026-03-05T17:00:00Z', arrivalTime: '2026-03-05T18:45:00Z', duration: 105, stops: 0, price: 195, direction: 'return' },
  // 2. Early-evening direct (Lufthansa, comfortable schedule)
  { id: 'fl-102', airline: 'Lufthansa', flightNumber: 'LH 1238', origin: 'Berlin', destination: 'Vienna', departureTime: '2026-03-05T19:15:00Z', arrivalTime: '2026-03-05T21:00:00Z', duration: 105, stops: 0, price: 172, direction: 'return' },
  // 3. Budget option with one stop via Munich (longer duration)
  { id: 'fl-103', airline: 'Eurowings', flightNumber: 'EW 9545', origin: 'Berlin', destination: 'Vienna', departureTime: '2026-03-05T16:00:00Z', arrivalTime: '2026-03-05T19:50:00Z', duration: 230, stops: 1, price: 72, direction: 'return' },
  // 4. Ultra-low-cost direct (Ryanair, late night)
  { id: 'fl-104', airline: 'Ryanair', flightNumber: 'FR 7302', origin: 'Berlin', destination: 'Vienna', departureTime: '2026-03-05T21:30:00Z', arrivalTime: '2026-03-05T23:15:00Z', duration: 105, stops: 0, price: 58, direction: 'return' },
  // 5. Afternoon direct (easyJet, leaves time for last meetings)
  { id: 'fl-105', airline: 'easyJet', flightNumber: 'U2 4591', origin: 'Berlin', destination: 'Vienna', departureTime: '2026-03-05T14:30:00Z', arrivalTime: '2026-03-05T16:15:00Z', duration: 105, stops: 0, price: 89, direction: 'return' },
];

export function getFlightPool(): Omit<FlightOption, 'reason'>[] {
  return FLIGHT_POOL;
}
