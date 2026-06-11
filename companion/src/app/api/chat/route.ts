import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import {
  getCharacterById,
  getMemoriesForCharacter,
  getRelationship,
  getRecentMessages,
  saveMessage,
  updateCharacterMood,
  type MemoryRow,
} from '@/lib/db';
import { CONSTITUTION, RESTRICTIONS, type Mood, type RelationshipLevel } from '@/lib/constitution';
import { parseMoodFromResponse, updateMood } from '@/lib/moodEngine';

export const runtime = 'nodejs';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { characterId, message, userName } = body;

    if (!characterId || !message) {
      return NextResponse.json(
        { error: 'characterId and message are required' },
        { status: 400 }
      );
    }

    const charId = parseInt(characterId, 10);
    if (isNaN(charId)) {
      return NextResponse.json({ error: 'Invalid characterId' }, { status: 400 });
    }

    // Load character
    const character = getCharacterById(charId);
    if (!character) {
      return NextResponse.json({ error: 'Character not found' }, { status: 404 });
    }

    // Load memories
    const memoryRows: MemoryRow[] = getMemoriesForCharacter(charId);
    const memories = memoryRows.map(m => ({
      content: m.content,
      type: m.type as 'backstory' | 'user_fact' | 'milestone' | 'conversation',
    }));

    // Load relationship
    const relationship = getRelationship(charId);
    const relationshipLevel: RelationshipLevel = (relationship?.level as RelationshipLevel) || 'stranger';

    // Load recent message history
    const recentMessages = getRecentMessages(charId, RESTRICTIONS.maxMessageHistory);

    // Determine time since last message for mood drift
    let timeSinceLastMs = 0;
    if (recentMessages.length > 0) {
      const lastMsg = recentMessages[recentMessages.length - 1];
      timeSinceLastMs = Date.now() - new Date(lastMsg.created_at).getTime();
    }

    // Update mood based on user message
    const libidobBoost = character.libidobLevel === 'high' || character.libidobLevel === 'very_high';
    const updatedMood = updateMood(character.mood, message, timeSinceLastMs, libidobBoost);

    // Build system prompt
    const systemPrompt = CONSTITUTION.buildSystemPrompt(
      {
        name: character.name,
        age: character.age,
        appearance: character.appearance,
        personality: character.personality,
        hobbies: character.hobbies,
        backstory: character.backstory,
        sexualPersonality: character.sexualPersonality,
        mood: updatedMood,
        libidobLevel: character.libidobLevel,
      },
      updatedMood,
      character.libidobLevel,
      memories,
      relationshipLevel,
      userName
    );

    // Build messages array for Claude
    const chatMessages: Array<{ role: 'user' | 'assistant'; content: string }> = [];

    // Add conversation history
    for (const msg of recentMessages) {
      chatMessages.push({
        role: msg.role,
        content: msg.content,
      });
    }

    // Add current user message
    chatMessages.push({
      role: 'user',
      content: message,
    });

    // Call Claude
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: systemPrompt,
      messages: chatMessages,
    });

    const assistantContent = response.content[0];
    if (assistantContent.type !== 'text') {
      return NextResponse.json({ error: 'Unexpected response type from Claude' }, { status: 500 });
    }

    const assistantMessage = assistantContent.text;

    // Infer mood from assistant's response too (secondary mood signal)
    let finalMood = updatedMood;
    try {
      const moodInferencePrompt = CONSTITUTION.buildMoodInferencePrompt(
        assistantMessage,
        updatedMood,
        character.name
      );
      const moodResponse = await anthropic.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 10,
        messages: [{ role: 'user', content: moodInferencePrompt }],
      });
      const moodText = moodResponse.content[0].type === 'text' ? moodResponse.content[0].text : '';
      const inferredMood = parseMoodFromResponse(moodText);
      finalMood = inferredMood;
    } catch {
      // If mood inference fails, keep the updated mood from user message
      finalMood = updatedMood;
    }

    // Save messages to DB
    saveMessage(charId, 'user', message, updatedMood);
    saveMessage(charId, 'assistant', assistantMessage, finalMood);

    // Update character mood in DB
    updateCharacterMood(charId, finalMood);

    return NextResponse.json({
      response: assistantMessage,
      newMood: finalMood,
      libidobLevel: character.libidobLevel,
    });
  } catch (error) {
    console.error('POST /api/chat error:', error);
    if (error instanceof Error && error.message.includes('API key')) {
      return NextResponse.json(
        { error: 'Invalid or missing Anthropic API key. Set ANTHROPIC_API_KEY in .env.local' },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to process chat message' },
      { status: 500 }
    );
  }
}
