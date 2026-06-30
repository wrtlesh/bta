'use client';

import { CardModel } from '@/core/cards/types';

interface CalendarCardData extends CardModel {
  type: 'calendar-events';
  body: {
    events: Array<{
      title: string;
      type: string;
      startTime: string;
      endTime: string;
      location?: string;
    }>;
  };
}

interface Props {
  card: CardModel;
  onAction: (actionId: string, value: string) => void;
}

export function CalendarEventsCardComponent({ card, onAction }: Props) {
  const data = card as CalendarCardData;

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {data.body.events.map((event, idx) => {
          const start = new Date(event.startTime);
          const dateStr = start.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
          const timeStr = start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });

          return (
            <div key={idx} className="flex items-start gap-3 p-2 rounded bg-gray-50 border border-gray-200">
              <div className="text-xs text-gray-500 w-24 flex-shrink-0">
                <div>{dateStr}</div>
                <div>{timeStr}</div>
              </div>
              <div>
                <div className="text-sm font-medium">{event.title}</div>
                {event.location && <div className="text-xs text-gray-500">{event.location}</div>}
              </div>
            </div>
          );
        })}
      </div>
      <button
        onClick={() => onAction('confirm-calendar', 'confirm')}
        className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
      >
        Looks good, submit for approval
      </button>
    </div>
  );
}
