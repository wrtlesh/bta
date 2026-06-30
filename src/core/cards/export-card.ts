import { ReservationExport } from '@/core/state/types';
import { ExportReadyCard } from './types';

export function buildExportReadyCard(data: ReservationExport, tripId: string): ExportReadyCard {
  const nights = Math.max(1, Math.ceil(
    (new Date(data.hotel.checkOut).getTime() - new Date(data.hotel.checkIn).getTime()) / (1000 * 60 * 60 * 24)
  ));

  return {
    type: 'export-ready',
    title: '📦 Reservation Package',
    body: {
      message: 'Your approved reservation is ready to send to the trip sponsor.',
      tripSummary: `${data.departureCity} → ${data.destination}, ${data.tripDates.departure} to ${data.tripDates.return}`,
      totalCost: data.totalCost,
      tripId,
      flight: {
        airline: data.flight.airline,
        outbound: `${data.flight.flightNumbers[0]} (${data.flight.outbound.departure})`,
        return: `${data.flight.flightNumbers[1]} (${data.flight.return.departure})`,
        totalPrice: data.flight.totalPrice,
      },
      hotel: {
        name: data.hotel.name,
        nights,
        pricePerNight: data.hotel.nightlyRate,
        totalPrice: data.hotel.totalPrice,
      },
    },
    actions: [
      { id: 'download-json', label: 'Download JSON', type: 'download', value: `/api/export/${tripId}?format=json` },
      { id: 'download-csv', label: 'Download CSV', type: 'download', value: `/api/export/${tripId}?format=csv` },
    ],
  };
}
