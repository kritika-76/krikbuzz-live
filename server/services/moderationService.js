
import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;

const ai = apiKey
  ? new GoogleGenAI({ apiKey })
  : null;

// Check whether a chat message is safe
export const moderateMessage = async (message) => {
  if (!ai) {
    throw new Error('Gemini API is not configured');
  }

  const prompt = `
You are a chat moderation system for a public cricket platform.

Check the following user message for:
- Harassment or personal attacks
- Hate speech or discriminatory language
- Threats or encouragement of violence
- Explicit abusive or severely offensive language

Return ONLY valid JSON in this format:
{"allowed": true}
or
{"allowed": false}

When uncertain, allow ordinary cricket banter, criticism, and competitive sports language.

User message:
${JSON.stringify(message)}
`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      temperature: 0,
    },
  });

  try {
    const result = JSON.parse(response.text);

    if (typeof result.allowed !== 'boolean') {
      throw new Error('Invalid moderation response');
    }

    return result.allowed;
  } catch {
    throw new Error('Unable to validate moderation response');
  }
};
