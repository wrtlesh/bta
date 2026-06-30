import { ApprovalRequest } from '@/core/state/types';
import { getSession, updateSession, advanceStage } from '@/core/state';

export async function submitApproval(sessionId: string): Promise<ApprovalRequest> {
  const session = getSession(sessionId);

  if (!session.tripRequest || !session.selectedFlight || !session.selectedHotel) {
    throw new Error('Cannot submit approval: missing trip data');
  }

  const flightCost = session.selectedFlight.outbound.price + session.selectedFlight.return.price;
  const totalCost = flightCost + session.selectedHotel.totalPrice;

  const approval: ApprovalRequest = {
    id: `apr-${session.sessionId}`,
    tripId: session.tripRequest.id,
    employeeName: session.employeeName || 'Unknown',
    destination: session.tripRequest.destination,
    dates: {
      departure: session.tripRequest.departureDate,
      return: session.tripRequest.returnDate,
    },
    selectedFlight: session.selectedFlight,
    selectedHotel: session.selectedHotel,
    totalCost,
    budget: session.tripRequest.budget,
    status: 'pending',
  };

  updateSession(sessionId, { approvalRequest: approval });
  advanceStage(sessionId, 'approval_pending');

  return approval;
}

export async function decideApproval(
  sessionId: string,
  decision: 'approved' | 'rejected',
  reason?: string
): Promise<ApprovalRequest> {
  const session = getSession(sessionId);

  if (!session.approvalRequest) {
    throw new Error('No pending approval');
  }

  if (session.approvalRequest.status !== 'pending') {
    throw new Error('Approval already decided');
  }

  const updated: ApprovalRequest = {
    ...session.approvalRequest,
    status: decision,
    rejectionReason: reason,
    decidedAt: new Date().toISOString(),
  };

  updateSession(sessionId, { approvalRequest: updated });
  advanceStage(sessionId, 'approval_decided');

  return updated;
}
