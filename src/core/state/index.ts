// Session state store — in-memory, keyed by session ID
import { SessionState } from './types';
import { createInitialState, transition, resetSession } from './machine';

export type { SessionState, ConversationStage, TripRequest, FlightOption, HotelOption, CalendarEvent, ApprovalRequest, ReservationExport } from './types';
export { canTransition, transition, createInitialState, resetSession } from './machine';

const sessions = new Map<string, SessionState>();

export function getSession(sessionId: string): SessionState {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, createInitialState(sessionId));
  }
  return sessions.get(sessionId)!;
}

export function updateSession(sessionId: string, updates: Partial<SessionState>): SessionState {
  const current = getSession(sessionId);
  const updated = { ...current, ...updates };
  sessions.set(sessionId, updated);
  return updated;
}

export function advanceStage(sessionId: string, to: SessionState['stage']): SessionState {
  const current = getSession(sessionId);
  if (current.stage === to) return current; // already at target stage
  const advanced = transition(current, to);
  sessions.set(sessionId, advanced);
  return advanced;
}

export function clearSession(sessionId: string): SessionState {
  const current = getSession(sessionId);
  const reset = resetSession(current);
  sessions.set(sessionId, reset);
  return reset;
}

export function getAllSessions(): SessionState[] {
  return Array.from(sessions.values());
}
