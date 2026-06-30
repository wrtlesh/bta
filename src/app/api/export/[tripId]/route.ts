import { NextRequest, NextResponse } from 'next/server';
import { getAllSessions } from '@/core/state';
import { exportToCSV } from '@/core/tools/export';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  const { tripId } = await params;
  const format = request.nextUrl.searchParams.get('format');

  if (!format || !['json', 'csv'].includes(format)) {
    return NextResponse.json({ error: "format must be 'json' or 'csv'" }, { status: 400 });
  }

  const sessions = getAllSessions();
  const session = sessions.find(s => s.tripRequest?.id === tripId);

  if (!session || !session.exportData) {
    return NextResponse.json({ error: 'Export not found' }, { status: 404 });
  }

  if (session.approvalRequest?.status !== 'approved') {
    return NextResponse.json({ error: 'Export available only for approved trips' }, { status: 403 });
  }

  if (format === 'json') {
    return new NextResponse(JSON.stringify(session.exportData, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="reservation-${tripId}.json"`,
      },
    });
  }

  const csv = exportToCSV(session.exportData);
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="reservation-${tripId}.csv"`,
    },
  });
}
