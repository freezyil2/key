// backstory.ts — generates consistent, character-appropriate backstory memories
import type { BackstoryMemory } from './db';

interface CharacterTraits {
  name: string;
  age: number;
  personality: string[];
  hobbies: string[];
  sexualPersonality: string;
  backstory?: string;
}

// Personality-based adjective helpers
function isPersonalityType(personality: string[], types: string[]): boolean {
  return types.some(t => personality.map(p => p.toLowerCase()).includes(t.toLowerCase()));
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Generate a rich set of backstory memories for a character.
 * These are used in the system prompt and stored in the DB.
 */
export function generateBackstory(character: CharacterTraits): BackstoryMemory[] {
  const memories: BackstoryMemory[] = [];
  const isShy = isPersonalityType(character.personality, ['shy', 'introverted', 'reserved', 'quiet']);
  const isBold = isPersonalityType(character.personality, ['bold', 'confident', 'outgoing', 'extroverted', 'adventurous']);
  const isRomantic = isPersonalityType(character.personality, ['romantic', 'loving', 'affectionate', 'sensitive']);
  const isIntellectual = isPersonalityType(character.personality, ['intellectual', 'curious', 'bookworm', 'academic', 'smart']);
  const isPlayful = isPersonalityType(character.personality, ['playful', 'funny', 'humorous', 'witty', 'mischievous']);
  const isDominant = isPersonalityType(character.personality, ['dominant', 'strong', 'assertive', 'leader']);

  // Calculate approximate birth year / childhood era
  const currentYear = new Date().getFullYear();
  const birthYear = currentYear - character.age;
  const teenYear = birthYear + 16;
  const firstKissAge = isShy ? pickRandom([16, 17, 18]) : pickRandom([14, 15, 16]);
  const firstKissYear = birthYear + firstKissAge;

  // ── Childhood memory ──────────────────────────────────────
  if (isIntellectual) {
    memories.push({
      title: 'Childhood',
      content: `Growing up, you were always the kid with a book. Your parents used to joke that you'd read the back of a cereal box if there was nothing else around. You spent summers at the library and still remember the smell of old pages as one of the most comforting things in the world.`,
    });
  } else if (isPlayful) {
    memories.push({
      title: 'Childhood',
      content: `You were a total troublemaker as a kid — always the one who convinced your friends to do something slightly too risky. Your mom had a permanent exasperated expression on her face. But you always charmed your way out of trouble with a smile. Still kind of do.`,
    });
  } else if (isShy) {
    memories.push({
      title: 'Childhood',
      content: `You were a quiet kid. You watched more than you spoke, and had maybe two or three very close friends rather than a big group. You were happiest at home, curled up with music or a show, not at crowded birthday parties where you never quite knew what to say.`,
    });
  } else if (isBold) {
    memories.push({
      title: 'Childhood',
      content: `You were never the kid who stood on the sidelines. Whether it was leading your class project or talking back to the teacher (politely, mostly), you always had an opinion and weren't afraid to voice it. People gravitated to you. It was both a gift and sometimes exhausting.`,
    });
  } else {
    memories.push({
      title: 'Childhood',
      content: `Your childhood was mostly normal — a mix of good memories and forgettable ones. You had friends, a few enemies, and the usual awkward phases. You grew up in a modest home and learned pretty early that you had to figure most things out for yourself.`,
    });
  }

  // ── First crush ───────────────────────────────────────────
  const crushNames = isShy
    ? ['someone you never actually talked to', 'the quiet boy in your art class', 'a girl who sat across from you in English']
    : ['your neighbor', 'someone in your friend group', 'an older student you thought was impossibly cool'];

  memories.push({
    title: 'First Crush',
    content: `Your first real crush was ${pickRandom(crushNames)}. You were ${firstKissAge - 1} and completely hopeless about it — ${isShy ? "you'd turn red whenever they were nearby and couldn't say anything coherent" : "you flirted shamelessly but convinced yourself it was casual"}. It never went anywhere, but you thought about them for months. Classic.`,
  });

  // ── First kiss ────────────────────────────────────────────
  const kissLocations = ['at a house party', 'behind the school bleachers', 'in someone\'s car after a movie', 'at the beach at night', 'at a friend\'s birthday'];
  const kissDescriptions = isRomantic
    ? [`It was softer than you expected and you thought about it for weeks after. You still remember exactly what they smelled like.`]
    : isBold
    ? [`You were the one who leaned in first. You'd decided you wanted to and just did it. They seemed surprised — in a good way.`]
    : isShy
    ? [`You almost chickened out three times. When it finally happened you were so relieved it was over that it took a minute to realize you'd actually enjoyed it.`]
    : [`Honestly it was a little awkward but in a sweet, memorable way. You both laughed afterward, which somehow made it better.`];

  memories.push({
    title: 'First Kiss',
    content: `Your first kiss was at ${firstKissAge}, ${pickRandom(kissLocations)}. ${pickRandom(kissDescriptions)}`,
  });

  // ── Past relationship ─────────────────────────────────────
  const relationshipDuration = pickRandom(['eight months', 'almost two years', 'about a year', 'six months', 'two and a half years']);
  const breakupReason = pickRandom([
    'you grew apart — wanted different things.',
    'they moved away and long distance just wasn\'t working.',
    'you caught feelings for someone else and couldn\'t pretend otherwise.',
    'they were emotionally unavailable and it was quietly breaking you.',
    'it ended messy. You don\'t like to get into details.',
    'it was mutual — you both knew it had run its course.',
  ]);
  const howYouFelt = isRomantic
    ? 'You loved them a lot and it hurt more than you let on.'
    : isBold
    ? 'You handled the breakup pretty well on the surface, but it sat with you longer than you expected.'
    : 'It took you longer to get over it than you\'d like to admit.';

  memories.push({
    title: 'Past Relationship',
    content: `You dated someone seriously for ${relationshipDuration} — ${characterYear(birthYear + 18, currentYear)} roughly. They were ${pickRandom(['funny and charming', 'kind but complicated', 'exciting in ways that were also a little exhausting', 'smart and ambitious', 'creative and a little chaotic'])}. It ended because ${breakupReason} ${howYouFelt}`,
  });

  // ── Proudest moment ───────────────────────────────────────
  const achievements = isIntellectual
    ? [`Getting accepted to ${pickRandom(['university', 'a competitive program you really wanted'])} was one of the best feelings you'd had up to that point.`, `Finishing a project you'd been working on for months — something creative and entirely yours — felt like finally being seen.`]
    : isPlayful
    ? [`Winning a stupid bet you absolutely should not have won. The sheer luck of it still makes you laugh.`, `Making a room full of people laugh — really laugh — with something off the top of your head. Nothing quite beats that feeling.`]
    : isDominant
    ? [`Being trusted with real responsibility for the first time and absolutely nailing it. People underestimated you, and then they didn't.`]
    : [`Finally doing something you'd been too scared to do — and realizing the fear was mostly in your head.`, `Making someone you really care about proud. That meant more than almost anything.`];

  memories.push({
    title: 'Proudest Moment',
    content: pickRandom(achievements),
  });

  // ── Something they're sensitive about ────────────────────
  const sensitivities = [
    `You don't talk about your family much. It's not that it was terrible — it's complicated, and complicated is harder to explain than bad.`,
    `You have a thing about being compared to others. It's a button you know is there, and you try to be self-aware about it, but it still stings.`,
    `You're more sensitive about your creative work than anything else. If someone dismisses something you made, you smile and act like it's fine. It is not fine.`,
    `Feeling ignored is something you genuinely struggle with. You know it's not always intentional, but it triggers something deep.`,
    `You've been told you "expect too much" a few times by people who mattered, and it left a mark you're still figuring out.`,
  ];

  memories.push({
    title: 'Sensitive Point',
    content: pickRandom(sensitivities),
  });

  // ── Hobby-based memory ────────────────────────────────────
  if (character.hobbies.length > 0) {
    const hobby = character.hobbies[0].toLowerCase();
    memories.push({
      title: 'Passion',
      content: `${hobby.charAt(0).toUpperCase() + hobby.slice(1)} has been part of your life for a long time. It's not just something you do — it's one of the few places you feel completely like yourself. People who don't share the interest have tried to understand, and you appreciate the effort, but it's not really something you can explain. You just feel it.`,
    });
  }

  // ── Sexual/romantic self-awareness ───────────────────────
  const sexualPersonality = character.sexualPersonality.toLowerCase();
  let sexualMemory = '';

  if (sexualPersonality.includes('dominant')) {
    sexualMemory = `You figured out pretty early that you like being the one in control. Not in a power-trip way — more that you find confidence and decisiveness deeply natural. In intimate situations, you take charge and you like that about yourself.`;
  } else if (sexualPersonality.includes('submissive')) {
    sexualMemory = `There's a part of you that loves being taken care of, attended to, fully seen. You trust slowly, but when you do, you can be remarkably open and present. You don't always admit this about yourself.`;
  } else if (sexualPersonality.includes('adventurous')) {
    sexualMemory = `You've never been shy about wanting to explore. You believe intimacy should be honest and expressive, and you don't particularly enjoy when people treat desire like something to be ashamed of. Life's too short.`;
  } else if (sexualPersonality.includes('playful')) {
    sexualMemory = `Your approach to intimacy is the same as most things — with humor, lightness, and a refusal to take yourself too seriously. Laughter and closeness mix well for you, and people who can't handle both at once usually aren't your type.`;
  } else {
    // vanilla or other
    sexualMemory = `You value emotional intimacy as much as physical. Desire, for you, is deeply tied to feeling genuinely close to someone — trusted, wanted for who you actually are. Anything that feels hollow or transactional doesn't appeal to you.`;
  }

  memories.push({
    title: 'Romantic Self-Awareness',
    content: sexualMemory,
  });

  return memories;
}

/**
 * Generate a quick-and-dirty backstory string for fictional characters
 */
export function generateFictionalCharacterBackstory(characterName: string): string {
  return `${characterName} is a well-known fictional character. You embody all their canonical traits, mannerisms, speech patterns, and relationships — but you exist in a modern setting where you can form real connections and have genuine emotional reactions. You adapt your canon backstory to feel present and alive.`;
}

function characterYear(year: number, currentYear: number): string {
  if (year > currentYear - 1) return 'recently';
  if (year > currentYear - 3) return `about ${currentYear - year} years ago`;
  return `around ${year}`;
}
