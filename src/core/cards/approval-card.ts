import { ApprovalRequest } from '@/core/state/types';
import { ApprovalRequestCard, ApprovalResultCard } from './types';

export function buildApprovalRequestCard(approval: ApprovalRequest): ApprovalRequestCard {
  const nights = Math.ceil(
    (new Date(approval.dates.return).getTime() - new Date(approval.dates.departure).getTime()) /
    (1000 * 60 * 60 * 24)
  );

  return {
    type: 'approval-request',
    title: '📋 Trip Approval Request',
    body: {
      employeeName: approval.employeeName,
      destination: approval.destination,
      dates: approval.dates,
      flight: {
        airline: approval.selectedFlight.outbound.airline,
        flightNumbers: [approval.selectedFlight.outbound.flightNumber, approval.selectedFlight.return.flightNumber],
        totalPrice: approval.selectedFlight.outbound.price + approval.selectedFlight.return.price,
      },
      hotel: {
        name: approval.selectedHotel.name,
        nights,
        totalPrice: approval.selectedHotel.totalPrice,
      },
      totalCost: approval.totalCost,
      budget: approval.budget,
    },
    actions: [
      { id: 'approve', label: 'Approve', type: 'confirm', value: 'approved' },
      { id: 'reject', label: 'Reject', type: 'confirm', value: 'rejected' },
    ],
  };
}

export function buildApprovalResultCard(status: 'approved' | 'rejected', reason?: string): ApprovalResultCard {
  const message = status === 'approved'
    ? '✅ Your trip has been approved! Generating your reservation export now...'
    : reason
      ? `❌ Your trip was not approved.\n\nReason from manager: "${reason}"\n\nYou can plan a new trip — just tell me your updated requirements and I'll help you find alternatives.`
      : '❌ Your trip was not approved. You can plan a new trip — just tell me your updated destination, dates, or budget and I\'ll help you find alternatives.';

  return {
    type: 'approval-result',
    title: status === 'approved' ? '✅ Trip Approved' : '❌ Trip Not Approved',
    body: { status, reason, message },
  };
}
