import { NextRequest, NextResponse } from 'next/server';
import { decideApproval } from '@/core/tools/approval';
import { getAllSessions } from '@/core/state';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { decision, reason } = await request.json();

    if (!decision || !['approved', 'rejected'].includes(decision)) {
      return NextResponse.json({ error: 'decision must be "approved" or "rejected"' }, { status: 400 });
    }

    // Find the session with this approval ID
    const sessions = getAllSessions();
    const session = sessions.find(s => s.approvalRequest?.id === id);

    if (!session) {
      return NextResponse.json({ error: 'Approval not found' }, { status: 404 });
    }

    if (session.approvalRequest?.status !== 'pending') {
      return NextResponse.json({ error: 'Approval already decided' }, { status: 409 });
    }

    const updated = await decideApproval(session.sessionId, decision, reason);

    return NextResponse.json({ success: true, approval: updated });
  } catch (error) {
    console.error('Approval decision error:', error);
    return NextResponse.json({ error: 'Failed to process decision' }, { status: 500 });
  }
}
