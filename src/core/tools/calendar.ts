import { CalendarEvent } from '@/core/state/types';
import { CalendarEventParams } from '@/core/providers/calendar/interface';
import { MockCalendarProvider } from '@/core/providers/calendar/mock';

const provider = new MockCalendarProvider();

export async function createCalendarEvents(params: CalendarEventParams): Promise<CalendarEvent[]> {
  return provider.createEvents(params);
}
