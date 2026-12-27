
import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;

const ai = apiKey
  ? new GoogleGenAI({ apiKey })
  : null;

// Basic local moderation when Gemini is unavailable.
const fallbackModeration = (message) => {
  const text = String(message).toLowerCase();

  const blockedPatterns = [
    /\b(kill you|i will kill|death threat)\b/i,
    /\b(i will hurt you|going to hurt you)\b/i,
    /\b(kys|go die)\b/i,
    /\b(fuck you|motherfucker|bitch|cunt)\b/i,
  ];

  return !blockedPatterns.some((pattern) => pattern.test(text));
};

// Check whether a chat message is safe.
export const moderateMessage = async (message) => {
  if (!message || typeof message !== 'string') {
    return false;
  }

  // Use local moderation if Gemini is not configured.
  if (!ai) {
    return fallbackModeration(message);
  }

  const prompt = `
You are a chat moderation system for a public cricket platform.

Check for:
- Harassment or personal attacks
- Hate speech or discriminatory language
- Threats or encouragement of violence
- Explicit abusive or severely offensive language

Allow ordinary cricket banter, criticism, and competitive sports language.

Return ONLY valid JSON:
{"allowed": true}
or
{"allowed": false}

User message:
${JSON.stringify(message)}
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0,
      },
    });

    const result = JSON.parse(response.text);

    if (typeof result.allowed !== 'boolean') {
      return fallbackModeration(message);
    }

    return result.allowed;
  } catch (error) {
    console.warn(
      'Gemini moderation unavailable. Using local fallback.'
    );

    return fallbackModeration(message);
  }
};
