import { NextResponse } from 'next/server';
import { getAllSessions } from '@/core/state';
import { buildApprovalRequestCard } from '@/core/cards';

export async function GET() {
  const sessions = getAllSessions();
  const approvals = sessions
    .filter(s => s.approvalRequest && s.approvalRequest.status === 'pending')
    .map(s => ({
      ...s.approvalRequest!,
      card: buildApprovalRequestCard(s.approvalRequest!),
      sessionId: s.sessionId,
    }));

  return NextResponse.json({ approvals });
}
