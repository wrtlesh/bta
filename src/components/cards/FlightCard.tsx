'use client';

import React from 'react';
import { CardModel } from '@/core/cards/types';

interface FlightOption {
  id: string;
  airline: string;
  flightNumber: string;
  departureTime: string;
  arrivalTime: string;
  duration: number;
  price: number;
  stops: number;
  reason: string;
}

interface FlightCardData extends CardModel {
  type: 'flight-options';
  body: {
    tripSummary: string;
    budget: number;
    outboundOptions: FlightOption[];
    returnOptions: FlightOption[];
  };
}

interface Props {
  card: CardModel;
  onAction: (actionId: string, value: string) => void;
}

export function FlightOptionsCard({ card, onAction }: Props) {
  const data = card as FlightCardData;
  const [selectedOutbound, setSelectedOutbound] = React.useState<string | null>(null);
  const [selectedReturn, setSelectedReturn] = React.useState<string | null>(null);

  const handleConfirm = () => {
    if (selectedOutbound && selectedReturn) {
      onAction('select-flights', `${selectedOutbound},${selectedReturn}`);
    }
  };

  // Budget tracker: calculate selected flight costs
  const outboundFlight = data.body.outboundOptions.find(f => f.id === selectedOutbound);
  const returnFlight = data.body.returnOptions.find(f => f.id === selectedReturn);
  const selectedCost = (outboundFlight?.price || 0) + (returnFlight?.price || 0);
  const budgetUsedPct = Math.round((selectedCost / data.body.budget) * 100);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500 font-medium">{data.body.tripSummary}</span>
        <span className="font-semibold text-blue-700">Budget: €{data.body.budget}</span>
      </div>

      {/* Budget tracker bar */}
      {selectedCost > 0 && (
        <div className="bg-gray-100 rounded-lg p-2">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-600">Flights: €{selectedCost}</span>
            <span className={selectedCost > data.body.budget / 2 ? 'text-amber-600 font-medium' : 'text-green-600 font-medium'}>
              {budgetUsedPct}% of total budget
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full transition-all ${budgetUsedPct > 70 ? 'bg-amber-500' : 'bg-green-500'}`}
              style={{ width: `${Math.min(100, budgetUsedPct)}%` }}
            />
          </div>
        </div>
      )}

      <div>
        <h4 className="font-semibold text-sm text-gray-700 mb-2">Outbound Flights</h4>
        <div className="space-y-2">
          {data.body.outboundOptions.map(f => (
            <FlightOptionCard
              key={f.id}
              flight={f}
              selected={selectedOutbound === f.id}
              onSelect={() => setSelectedOutbound(f.id)}
            />
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-sm text-gray-700 mb-2">Return Flights</h4>
        <div className="space-y-2">
          {data.body.returnOptions.map(f => (
            <FlightOptionCard
              key={f.id}
              flight={f}
              selected={selectedReturn === f.id}
              onSelect={() => setSelectedReturn(f.id)}
            />
          ))}
        </div>
      </div>

      {selectedOutbound && selectedReturn && (
        <button
          onClick={handleConfirm}
          className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          Confirm Flight Selection
        </button>
      )}
    </div>
  );
}

function FlightOptionCard({ flight, selected, onSelect }: { flight: FlightOption; selected: boolean; onSelect: () => void }) {
  const depTime = new Date(flight.departureTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  const arrTime = new Date(flight.arrivalTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  const hours = Math.floor(flight.duration / 60);
  const mins = flight.duration % 60;
  const durationStr = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

  return (
    <div
      onClick={onSelect}
      className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
        selected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300 bg-white'
      }`}
    >
      <div className="flex justify-between items-center">
        <div>
          <span className="font-semibold text-sm">{flight.airline}</span>
          <span className="text-xs text-gray-500 ml-2">{flight.flightNumber}</span>
        </div>
        <span className="font-bold text-blue-700">€{flight.price}</span>
      </div>
      <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
        <span>{depTime} → {arrTime}</span>
        <span>•</span>
        <span>{durationStr}</span>
        <span>•</span>
        <span>{flight.stops === 0 ? 'Direct' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`}</span>
      </div>
      <div className="mt-1 text-xs text-green-700 italic">💡 {flight.reason}</div>
    </div>
  );
}
