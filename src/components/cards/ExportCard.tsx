'use client';

import { CardModel } from '@/core/cards/types';

interface ExportData extends CardModel {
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

export function ExportReadyCardComponent({ card }: { card: CardModel }) {
  const data = card as ExportData;

  return (
    <div className="p-4 rounded-lg border-2 border-green-300 bg-green-50 space-y-3">
      <div className="font-semibold text-lg text-green-700">{data.title}</div>
      <p className="text-sm text-gray-700">{data.body.message}</p>

      <div className="bg-white rounded-md border border-green-200 p-3 space-y-2 text-sm">
        <div className="font-medium text-gray-800">✈️ {data.body.tripSummary}</div>
        <div className="grid grid-cols-2 gap-2 text-gray-600">
          <div>
            <span className="text-gray-500">Flights:</span>
            <span className="ml-1">{data.body.flight.airline}</span>
          </div>
          <div>
            <span className="text-gray-500">Flight cost:</span>
            <span className="ml-1 font-medium">€{data.body.flight.totalPrice}</span>
          </div>
          <div>
            <span className="text-gray-500">Outbound:</span>
            <span className="ml-1">{data.body.flight.outbound}</span>
          </div>
          <div>
            <span className="text-gray-500">Return:</span>
            <span className="ml-1">{data.body.flight.return}</span>
          </div>
          <div>
            <span className="text-gray-500">Hotel:</span>
            <span className="ml-1">{data.body.hotel.name}</span>
          </div>
          <div>
            <span className="text-gray-500">Hotel cost:</span>
            <span className="ml-1 font-medium">€{data.body.hotel.pricePerNight}/night × {data.body.hotel.nights} = €{data.body.hotel.totalPrice}</span>
          </div>
        </div>
        <div className="pt-1 border-t border-green-200 font-bold text-gray-800">
          Total trip cost: €{data.body.totalCost}
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <a
          href={`/api/export/${data.body.tripId}?format=json`}
          download
          className="px-4 py-2 bg-green-700 text-white text-sm rounded-md hover:bg-green-800 transition-colors font-medium"
        >
          📥 Download JSON
        </a>
        <a
          href={`/api/export/${data.body.tripId}?format=csv`}
          download
          className="px-4 py-2 bg-green-700 text-white text-sm rounded-md hover:bg-green-800 transition-colors font-medium"
        >
          📥 Download CSV
        </a>
      </div>
    </div>
  );
}
