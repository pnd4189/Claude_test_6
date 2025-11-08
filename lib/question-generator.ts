import { GenerationRequest, Question } from "@/types";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Generate prompt for question generation
function generatePrompt(
  text: string,
  questionTypes: string[],
  numQuestions: number,
  additionalContext?: string
): string {
  const typesStr = questionTypes.join(", ");

  return `You are an expert quiz generator. Given the following text, generate ${numQuestions} high-quality quiz questions.

Question types to generate: ${typesStr}

Text to analyze:
${text}

${additionalContext ? `Additional context:\n${additionalContext}\n` : ""}

Generate exactly ${numQuestions} questions in the following JSON format:
{
  "questions": [
    {
      "type": "multiple-choice" | "true-false" | "short-answer",
      "question": "The question text",
      "options": ["Option A", "Option B", "Option C", "Option D"], // Only for multiple-choice
      "correctAnswer": "The correct answer",
      "explanation": "Brief explanation of the correct answer"
    }
  ]
}

Requirements:
- For multiple-choice: Provide 4 options (A, B, C, D)
- For true-false: correctAnswer should be "True" or "False"
- For short-answer: correctAnswer should be a concise correct answer
- Make questions challenging but fair
- Base all questions on the provided text
- Include clear explanations

Respond ONLY with valid JSON, no additional text.`;
}

// Generate questions using OpenRouter
async function generateWithOpenRouter(
  modelId: string,
  prompt: string
): Promise<string> {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.NEXTAUTH_URL || "http://localhost:3000",
    },
    body: JSON.stringify({
      model: modelId,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenRouter API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// Generate questions using Gemini
async function generateWithGemini(
  modelId: string,
  prompt: string
): Promise<string> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  const model = genAI.getGenerativeModel({ model: modelId });

  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
}

// Generate questions using Mistral
async function generateWithMistral(
  modelId: string,
  prompt: string
): Promise<string> {
  const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: modelId,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    throw new Error(`Mistral API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// Generate questions using Groq
async function generateWithGroq(
  modelId: string,
  prompt: string
): Promise<string> {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: modelId,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// Main question generation function
export async function generateQuestions(
  request: GenerationRequest
): Promise<Question[]> {
  const prompt = generatePrompt(
    request.text,
    request.questionTypes,
    request.numQuestions,
    request.additionalContext
  );

  let responseText: string;

  switch (request.providerId) {
    case "openrouter":
      responseText = await generateWithOpenRouter(request.modelId, prompt);
      break;
    case "gemini":
      responseText = await generateWithGemini(request.modelId, prompt);
      break;
    case "mistral":
      responseText = await generateWithMistral(request.modelId, prompt);
      break;
    case "groq":
      responseText = await generateWithGroq(request.modelId, prompt);
      break;
    default:
      throw new Error(`Unknown provider: ${request.providerId}`);
  }

  // Parse JSON response
  try {
    // Remove markdown code blocks if present
    let jsonStr = responseText.trim();
    if (jsonStr.startsWith("```json")) {
      jsonStr = jsonStr.replace(/```json\n?/g, "").replace(/```\n?/g, "");
    } else if (jsonStr.startsWith("```")) {
      jsonStr = jsonStr.replace(/```\n?/g, "");
    }

    const parsed = JSON.parse(jsonStr);

    // Add IDs to questions
    const questions: Question[] = parsed.questions.map(
      (q: any, index: number) => ({
        ...q,
        id: `q${index + 1}`,
      })
    );

    return questions;
  } catch (error) {
    console.error("Error parsing response:", error);
    console.error("Response text:", responseText);
    throw new Error("Failed to parse AI response. Please try again.");
  }
}
