import { convertToModelMessages, smoothStream, streamText } from 'ai';
import { google } from '@ai-sdk/google';

const ALLOWED_MODELS = new Set(['gemini-3-flash-preview', 'gemini-2.5-flash']);

export async function POST(req) {
  const body = await req.json();
  if (!Array.isArray(body?.messages)) {
    return Response.json({ error: 'Invalid messages payload' }, { status: 400 });
  }

  const selectedModel = ALLOWED_MODELS.has(body.model)
    ? body.model
    : 'gemini-2.5-flash';

  const result = streamText({
    model: google(selectedModel),
    system: 'You are a helpful assistant.',
    messages: await convertToModelMessages(body.messages),
    experimental_transform: smoothStream({
      delayInMs: 20,
      chunking: 'word',
    }),
  });

  return result.toUIMessageStreamResponse();
}
