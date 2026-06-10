# FlashForge

An AI-powered REST API that converts raw study notes into structured flashcards using an LLM with **guaranteed structured output**.

Paste in any notes, get back a clean JSON array of flashcards — each one with an application scenario, challenge question, answer, evidence quote, common misconception, and correction. Every response is validated against a Zod schema before it leaves the server.

---

## How It Works

```
POST /api/generate
{ "notes": "...", "cards": 5 }
         │
         ▼
   Zod validates request body
         │
         ▼
   LLM (gpt-4o-mini via OpenRouter)
   with structured output schema
         │
         ▼
   Zod validates LLM response
         │
         ▼
{ "flashcards": [...] }
```

The LLM is constrained to return JSON that exactly matches the `FlashcardResponseSchema` — no markdown, no freeform text, just clean structured data every time.

---

## Flashcard Structure

Each generated card has six fields:

| Field | Description |
|---|---|
| `application` | A real-world scenario where this concept is needed |
| `challenge` | A specific problem to solve in that scenario |
| `answer` | The correct solution with a brief explanation |
| `evidence` | A direct quote from the source notes supporting the answer |
| `misconception` | A common mistake a student might make |
| `correction` | Why the misconception is wrong, citing the notes |

---

## Example

**Request:**
```bash
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "notes": "A closure is a function that remembers variables from its outer scope even after the outer function has returned.",
    "cards": 1
  }'
```

**Response:**
```json
{
  "flashcards": [
    {
      "application": "You are building a counter button in a web app and need it to track click state without using global variables.",
      "challenge": "How do you create a function that increments a private counter each time it is called?",
      "answer": "Use a closure — return an inner function from an outer function that holds the count variable in its scope.",
      "evidence": "A closure is a function that remembers variables from its outer scope even after the outer function has returned.",
      "misconception": "The counter resets every time the inner function is called because the outer function already finished.",
      "correction": "The outer function's scope is preserved in memory by the closure, so the variable persists across calls."
    }
  ]
}
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- An [OpenRouter](https://openrouter.ai) API key

### Installation

```bash
git clone https://github.com/israelakinola/flashforge.git
cd flashforge
npm install
```

### Configuration

```bash
cp .env.example .env
# Add your OpenRouter API key to .env
```

### Run the server

```bash
npm run dev        # development (hot reload)
npm run build && npm start   # production
```

The server starts on **http://localhost:3000**.

### Test with the included client

```bash
# Edit notes.example.md with your own notes, then:
node test-client.js
```

---

## API Reference

### `POST /api/generate`

Generate flashcards from study notes.

**Request body:**

```json
{
  "notes": "string (required) — your study notes as plain text",
  "cards": "number (optional, default: 3) — how many cards to generate"
}
```

**Response:** `200 OK`

```json
{
  "flashcards": [
    {
      "application": "string",
      "challenge": "string",
      "answer": "string",
      "evidence": "string",
      "misconception": "string",
      "correction": "string"
    }
  ]
}
```

**Error response:** `500`

```json
{
  "error": "Failed to generate flashcards.",
  "details": "..."
}
```

---

## Project Structure

```
flashforge/
├── server.ts               # Hono server + route definitions
├── flashcard-generator.ts  # LLM call with structured output
├── schemas.ts              # Zod schemas for request + response
├── SYSTEM_PROMPT.md        # LLM system prompt (ACE format)
├── test-client.js          # Quick test script
├── notes.example.md        # Sample notes to test with
└── package.json
```

---

## Tech Stack

- **[Hono](https://hono.dev)** — fast, lightweight web framework
- **[@hono/zod-validator](https://github.com/honojs/middleware/tree/main/packages/zod-validator)** — request body validation middleware
- **[Zod](https://zod.dev)** — schema validation for both input and LLM output
- **[OpenAI SDK](https://github.com/openai/openai-node)** — structured output via `zodResponseFormat`
- **[OpenRouter](https://openrouter.ai)** — LLM API gateway (model: `gpt-4o-mini`)
- **TypeScript** + `tsx` for zero-config execution

---

## License

MIT
