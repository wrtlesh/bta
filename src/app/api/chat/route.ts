import { NextRequest, NextResponse } from 'next/server';
import { getProvider } from '@/core/llm';

export async function POST(request: NextRequest) {
  try {
    const { sessionId, message } = await request.json();

    if (!sessionId || !message) {
      return NextResponse.json({ error: 'sessionId and message are required' }, { status: 400 });
    }

    const provider = getProvider();
    const response = await provider.handleMessage(sessionId, message);

    return NextResponse.json(response);
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Assistant temporarily unavailable' },
      { status: 500 }
    );
  }
}
