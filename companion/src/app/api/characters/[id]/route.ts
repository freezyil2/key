import { NextResponse } from 'next/server';
import { getCharacterById, getMemoriesForCharacter, getRelationship } from '@/lib/db';

export const runtime = 'nodejs';

// GET /api/characters/[id] — get a single character with memories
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

    const character = getCharacterById(characterId);
    if (!character) {
      return NextResponse.json({ error: 'Character not found' }, { status: 404 });
    }

    const memories = getMemoriesForCharacter(characterId);
    const relationship = getRelationship(characterId);

    return NextResponse.json({
      character,
      memories,
      relationship,
    });
  } catch (error) {
    console.error('GET /api/characters/[id] error:', error);
    return NextResponse.json({ error: 'Failed to fetch character' }, { status: 500 });
  }
}
