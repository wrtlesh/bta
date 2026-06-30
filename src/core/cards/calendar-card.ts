import { CalendarEvent } from '@/core/state/types';
import { CalendarEventsCard } from './types';

export function buildCalendarEventsCard(events: CalendarEvent[]): CalendarEventsCard {
  return {
    type: 'calendar-events',
    title: '📅 Trip Calendar',
    body: {
      events: events.map(e => ({
        title: e.title,
        type: e.type,
        startTime: e.startTime,
        endTime: e.endTime,
        location: e.location,
      })),
    },
    actions: [{ id: 'confirm-calendar', label: 'Looks good, submit for approval', type: 'confirm', value: 'confirm' }],
  };
}
