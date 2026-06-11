import { NextResponse } from 'next/server';
import { getRecentMessages } from '@/lib/db';
import { RESTRICTIONS } from '@/lib/constitution';

export const runtime = 'nodejs';

// GET /api/messages/[id] — get recent messages for a character
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const characterId = parseInt(id, 10);

    if (isNaN(characterId)) {
      return NextResponse.json({ error: 'Invalid character ID' }, { status: 400 });
    }

    const messages = getRecentMessages(characterId, RESTRICTIONS.maxMessageHistory);

    return NextResponse.json({ messages });
  } catch (error) {
    console.error('GET /api/messages/[id] error:', error);
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}
