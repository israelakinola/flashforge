import 'dotenv/config';
import OpenAI from 'openai';
import { zodResponseFormat } from 'openai/helpers/zod';
import fs from 'fs/promises';

import { FlashcardResponseSchema } from './schemas.js';

const now = new Date();

function formatDate(date: Date) {
  return date.toISOString().replace("T", " ").split(".")[0];
}

console.log(`FlashForge — started at ${formatDate(now)}`);

// ==========================================================
// API Key Validation
// ==========================================================

const apiKey = process.env.OPENROUTER_API_KEY;

if (!apiKey || apiKey.trim() === "") {
  console.error("Error: OPENROUTER_API_KEY not found");
  process.exit(1);
}

console.log("API key loaded");

const openai = new OpenAI({
  apiKey: apiKey,
  baseURL: 'https://openrouter.ai/api/v1',
});


// ==========================================================
// Generating Flashcards
// ==========================================================

export async function generateFlashcards(
  notes: string,
  cards: number
) {
  // Load the system prompt from disk
  const systemPrompt = await fs.readFile(
    './SYSTEM_PROMPT.md',
    'utf-8'
  );

  const completion = await openai.chat.completions.parse({
    model: 'openai/gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: systemPrompt,
      },
      {
        role: 'user',
        content: `Generate ${cards} flashcards from the following notes:\n${notes}`,
      },
    ],
    response_format: zodResponseFormat(
      FlashcardResponseSchema,
      'flashcards'
    ),
  });

  return completion.choices[0].message.parsed;
}
