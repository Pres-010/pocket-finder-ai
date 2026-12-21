
import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

export async function askGroq({
  system,
  user,
  temperature = 0.2,
  max_completion_tokens = 3000
}) {
  if (!process.env.GROQ_API_KEY) {
    throw Object.assign(
      new Error('Missing GROQ_API_KEY. Add it to server/.env.'),
      { status: 503 }
    );
  }

  let response;

  try {
    response = await groq.chat.completions.create({
      model: 'openai/gpt-oss-120b',
      temperature,
      max_completion_tokens,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: system
        },
        {
          role: 'user',
          content: user
        }
      ]
    });
  } catch (error) {
    console.error('Groq API request failed:', error.message);

    throw Object.assign(
      new Error('The AI provider request failed. Check the server logs for details.'),
      {
        status: error.status === 429 ? 429 : 502,
        cause: error
      }
    );
  }

  const choice = response.choices?.[0];
const content = choice?.message?.content;

if (choice?.finish_reason === 'length') {
  console.error('Groq response reached its completion token limit.');

  throw Object.assign(
    new Error('The AI response reached its token limit. Increase the completion token budget.'),
    { status: 502 }
  );
}

  if (!content) {
    throw Object.assign(
      new Error('Groq returned an empty response.'),
      { status: 502 }
    );
  }

  try {
    return JSON.parse(content);
  } catch {
    throw Object.assign(
      new Error('Groq returned invalid JSON.'),
      { status: 502 }
    );
  }
}
