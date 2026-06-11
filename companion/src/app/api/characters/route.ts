import { NextResponse } from 'next/server';
import {
  getAllCharacters,
  createCharacter,
  type CreateCharacterInput,
} from '@/lib/db';
import { generateBackstory, generateFictionalCharacterBackstory } from '@/lib/backstory';
import type { LibidoLevel } from '@/lib/constitution';

export const runtime = 'nodejs';

// GET /api/characters — list all characters
export async function GET() {
  try {
    const characters = getAllCharacters();
    return NextResponse.json({ characters });
  } catch (error) {
    console.error('GET /api/characters error:', error);
    return NextResponse.json({ error: 'Failed to fetch characters' }, { status: 500 });
  }
}

// POST /api/characters — create a new character
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      name,
      age,
      appearance,
      personality,
      hobbies,
      backstory: manualBackstory,
      libidobLevel,
      sexualPersonality,
      imageUrl,
      isFictional,
      originalName,
    } = body;

    // Validation
    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const parsedAge = parseInt(age, 10);
    if (isNaN(parsedAge) || parsedAge < 18) {
      return NextResponse.json({ error: 'Age must be 18 or older' }, { status: 400 });
    }

    const personalityArr: string[] = Array.isArray(personality) ? personality : [];
    const hobbiesArr: string[] = Array.isArray(hobbies) ? hobbies : [];
    const libidobLevelVal: LibidoLevel = libidobLevel || 'medium';
    const sexualPersonalityVal: string = sexualPersonality || 'vanilla';

    // Generate backstory memories
    const generatedMemories = generateBackstory({
      name,
      age: parsedAge,
      personality: personalityArr,
      hobbies: hobbiesArr,
      sexualPersonality: sexualPersonalityVal,
      backstory: manualBackstory,
    });

    // For fictional characters, prepend a canonical backstory note
    const backstoryText = isFictional
      ? generateFictionalCharacterBackstory(originalName || name)
      : (manualBackstory || `${name} is a ${parsedAge}-year-old with a rich inner world and a story still unfolding.`);

    const input: CreateCharacterInput = {
      name,
      age: parsedAge,
      appearance: appearance || '',
      personality: personalityArr,
      hobbies: hobbiesArr,
      backstory: backstoryText,
      backstoryMemories: generatedMemories,
      libidobLevel: libidobLevelVal,
      sexualPersonality: sexualPersonalityVal,
      imageUrl: imageUrl || undefined,
      isFictional: !!isFictional,
      originalName: originalName || undefined,
    };

    const character = createCharacter(input);

    return NextResponse.json({ character }, { status: 201 });
  } catch (error) {
    console.error('POST /api/characters error:', error);
    return NextResponse.json({ error: 'Failed to create character' }, { status: 500 });
  }
}
