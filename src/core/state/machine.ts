// State machine managing conversation stage transitions
import { ConversationStage, SessionState } from './types';

const VALID_TRANSITIONS: Record<ConversationStage, ConversationStage[]> = {
  greeting: ['trip_parsing', 'flight_search'],
  trip_parsing: ['trip_parsing', 'flight_search'],
  flight_search: ['flight_selection'],
  flight_selection: ['hotel_search'],
  hotel_search: ['hotel_selection'],
  hotel_selection: ['calendar_creation'],
  calendar_creation: ['approval_pending'],
  approval_pending: ['approval_decided'],
  approval_decided: ['export_generated', 'trip_parsing'],
  export_generated: ['completed'],
  completed: ['greeting'],
};

export function canTransition(from: ConversationStage, to: ConversationStage): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

export function transition(session: SessionState, to: ConversationStage): SessionState {
  if (!canTransition(session.stage, to)) {
    throw new Error(`Invalid transition: ${session.stage} → ${to}`);
  }
  return { ...session, stage: to };
}

export function createInitialState(sessionId: string): SessionState {
  return {
    sessionId,
    stage: 'greeting',
    employeeName: null,
    tripRequest: null,
    flightOptions: [],
    selectedFlight: null,
    hotelOptions: [],
    selectedHotel: null,
    calendarEvents: [],
    approvalRequest: null,
    exportData: null,
  };
}

export function resetSession(session: SessionState): SessionState {
  return createInitialState(session.sessionId);
}
