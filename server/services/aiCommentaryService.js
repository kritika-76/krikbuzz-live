
import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;

const ai = apiKey
  ? new GoogleGenAI({ apiKey })
  : null;



// Generate one-line commentary with automatic retries
export const generateCommentary = async (ball) => {
  if (!ai) {
    throw new Error('Gemini API is not configured');
  }

  const prompt = `
You are a professional cricket commentator.

Generate exactly ONE short, engaging commentary line
for this cricket delivery.

Use ONLY the information provided below.
Do not invent player names, match statistics, or events.

Ball data:
${JSON.stringify(ball)}

Return only the commentary sentence.
`;

  const maxRetries = 2;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
        config: {
          temperature: 0.4,
        },
      });

      const commentary = response.text?.trim();

      if (!commentary) {
        throw new Error('Empty AI commentary response');
      }

      return commentary;
   
} catch (error) {
  const errorMessage = [
  error?.message,
  error?.status,
  error?.code,
  error?.response?.status,
  JSON.stringify(error),
]
  .filter(Boolean)
  .join(' ');

console.log('Gemini API error details:', errorMessage);

const isTemporaryError =
  /\b503\b/.test(errorMessage) ||
  /UNAVAILABLE|high demand/i.test(errorMessage);

const isQuotaError =
  /\b429\b|RESOURCE_EXHAUSTED|Quota exceeded/i.test(errorMessage);

if (isQuotaError) {
  console.log('Gemini daily quota exhausted. Using fallback commentary.');
  throw new Error('GEMINI_QUOTA_EXHAUSTED');
}

  if (!isTemporaryError || attempt === maxRetries) {
    throw error;
  }

  const delay = 1500 * (attempt + 1);

  console.log(
    `Gemini temporarily unavailable. Retry ${attempt + 1}/${maxRetries} in ${delay}ms`
  );

  await new Promise((resolve) => setTimeout(resolve, delay));
}

  }
};

