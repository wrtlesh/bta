'use client';
import { CardModel } from '@/core/cards/types';
import { FlightOptionsCard } from './cards/FlightCard';
import { HotelOptionsCard } from './cards/HotelCard';
import { CalendarEventsCardComponent } from './cards/CalendarCard';
import { ApprovalResultCardComponent } from './cards/ApprovalResultCard';
import { ExportReadyCardComponent } from './cards/ExportCard';

interface CardRendererProps {
  card: CardModel;
  onAction: (actionId: string, value: string) => void;
}

export function CardRenderer({ card, onAction }: CardRendererProps) {
  switch (card.type) {
    case 'flight-options':
      return <FlightOptionsCard card={card} onAction={onAction} />;
    case 'hotel-options':
      return <HotelOptionsCard card={card} onAction={onAction} />;
    case 'calendar-events':
      return <CalendarEventsCardComponent card={card} onAction={onAction} />;
    case 'approval-result':
      return <ApprovalResultCardComponent card={card} />;
    case 'export-ready':
      return <ExportReadyCardComponent card={card} />;
    default:
      return <div className="p-3 bg-gray-100 rounded text-sm text-gray-600">Unknown card type: {card.type}</div>;
  }
}
