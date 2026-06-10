/**
 * This Module setup Hono web server,and an API that generate flashcard based on user request
 * The JSON Body req Scheme is defined and validate with Zod
 * Send a Json Response containing the generated Flashcards.
 */
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { timing } from 'hono/timing';
import { logger } from 'hono/logger';
import { zValidator } from '@hono/zod-validator';
import * as z from 'zod';

import { generateFlashcards } from './flashcard-generator.js';

const app = new Hono();

/**
 * The logger log server activities (Request, Response)
 * The timing logs the duration of each activities;
 */
app.use(logger(), timing());
/**
 * Allows Frontend from different domain to call this API
 */
app.use('/api/*', cors());

//Define the shapes and schema for the JSON body this req would be accepting
const generateSchema = z.object({
  notes: z.string().min(1, "Field 'notes' is required."),
  cards: z.number().optional().default(3),
});

/**
 * Register the api/generate route path
 * The middleware use Zod to validate the request body based on the Schema Design in (generateSchema)
 */
app.post('/api/generate', zValidator('json', generateSchema), async (c) => {
  try {
    const { notes, cards } = await c.req.valid('json');
    const result = await generateFlashcards(notes, cards);
    return c.json(result);
  } catch (error: any) {
    console.error('Server Error:', error);
    return c.json(
      {
        error: 'Failed to generate flashcards.',
        details: error.message,
      },
      500
    );
  }
});

const port = 3000;
console.log(`🚀 Server running on http://localhost:${port}`);

//Start the Hono Server and pass which port to listen to
serve({
  fetch: app.fetch,
  port,
});