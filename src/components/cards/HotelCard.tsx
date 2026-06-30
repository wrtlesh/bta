'use client';

import { CardModel } from '@/core/cards/types';

interface HotelOption {
  id: string;
  name: string;
  starRating: number;
  pricePerNight: number;
  totalPrice: number;
  distanceToVenue: number;
  reason: string;
}

interface HotelCardData extends CardModel {
  type: 'hotel-options';
  body: {
    destination: string;
    nights: number;
    remainingBudget: number;
    options: HotelOption[];
  };
}

interface Props {
  card: CardModel;
  onAction: (actionId: string, value: string) => void;
}

export function HotelOptionsCard({ card, onAction }: Props) {
  const data = card as HotelCardData;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500 font-medium">
          {data.body.destination} • {data.body.nights} night{data.body.nights > 1 ? 's' : ''}
        </span>
        <span className="font-semibold text-blue-700">
          Remaining budget: €{data.body.remainingBudget}
        </span>
      </div>
      <div className="space-y-2">
        {data.body.options.map(h => (
          <div
            key={h.id}
            className="p-3 rounded-lg border-2 border-gray-200 bg-white hover:border-blue-300 transition-all"
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="font-semibold text-sm">{h.name}</span>
                <span className="ml-2 text-xs text-yellow-600">{'★'.repeat(h.starRating)}{'☆'.repeat(5 - h.starRating)}</span>
              </div>
              <div className="text-right">
                <div className="font-bold text-blue-700">€{h.pricePerNight}/night</div>
                <div className="text-xs text-gray-500">Total: €{h.totalPrice}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-1 text-xs text-gray-600">
              <span>📍 {h.distanceToVenue} km from venue</span>
              <span className={h.totalPrice <= data.body.remainingBudget ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                {h.totalPrice <= data.body.remainingBudget ? '✓ Within budget' : `⚠ Over by €${h.totalPrice - data.body.remainingBudget}`}
              </span>
            </div>
            <div className="mt-1 text-xs text-green-700 italic">💡 {h.reason}</div>
            <button
              onClick={() => onAction('select-hotel', h.id)}
              className="mt-2 px-4 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
            >
              Select This Hotel
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
