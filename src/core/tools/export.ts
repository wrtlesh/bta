import { ReservationExport } from '@/core/state/types';
import { getSession, updateSession, advanceStage } from '@/core/state';

export async function generateExport(sessionId: string): Promise<ReservationExport> {
  const session = getSession(sessionId);

  if (!session.tripRequest || !session.selectedFlight || !session.selectedHotel || !session.approvalRequest) {
    throw new Error('Cannot generate export: missing data');
  }

  if (session.approvalRequest.status !== 'approved') {
    throw new Error('Cannot generate export: trip not approved');
  }

  const flightCost = session.selectedFlight.outbound.price + session.selectedFlight.return.price;

  const exportData: ReservationExport = {
    employeeName: session.employeeName || 'Unknown',
    destination: session.tripRequest.destination,
    departureCity: session.tripRequest.departureCity,
    tripDates: {
      departure: session.tripRequest.departureDate,
      return: session.tripRequest.returnDate,
    },
    flight: {
      airline: session.selectedFlight.outbound.airline,
      flightNumbers: [session.selectedFlight.outbound.flightNumber, session.selectedFlight.return.flightNumber],
      outbound: {
        departure: session.selectedFlight.outbound.departureTime,
        arrival: session.selectedFlight.outbound.arrivalTime,
      },
      return: {
        departure: session.selectedFlight.return.departureTime,
        arrival: session.selectedFlight.return.arrivalTime,
      },
      totalPrice: flightCost,
    },
    hotel: {
      name: session.selectedHotel.name,
      checkIn: session.tripRequest.departureDate,
      checkOut: session.tripRequest.returnDate,
      nightlyRate: session.selectedHotel.pricePerNight,
      totalPrice: session.selectedHotel.totalPrice,
    },
    totalCost: flightCost + session.selectedHotel.totalPrice,
    approvedBy: 'Manager',
    approvedAt: session.approvalRequest.decidedAt || new Date().toISOString(),
  };

  updateSession(sessionId, { exportData });
  advanceStage(sessionId, 'export_generated');

  return exportData;
}

export function exportToCSV(data: ReservationExport): string {
  const headers = 'Employee,Destination,Departure City,Departure Date,Return Date,Airline,Flight Numbers,Outbound Departure,Outbound Arrival,Return Departure,Return Arrival,Flight Total,Hotel Name,Check-in,Check-out,Nightly Rate,Hotel Total,Grand Total,Approved By,Approved At';
  const row = [
    data.employeeName,
    data.destination,
    data.departureCity,
    data.tripDates.departure,
    data.tripDates.return,
    data.flight.airline,
    `"${data.flight.flightNumbers.join(',')}"`,
    data.flight.outbound.departure,
    data.flight.outbound.arrival,
    data.flight.return.departure,
    data.flight.return.arrival,
    data.flight.totalPrice,
    data.hotel.name,
    data.hotel.checkIn,
    data.hotel.checkOut,
    data.hotel.nightlyRate,
    data.hotel.totalPrice,
    data.totalCost,
    data.approvedBy,
    data.approvedAt,
  ].join(',');

  return `${headers}\n${row}`;
}
