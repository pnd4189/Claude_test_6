import { AIProvider, AIModel } from "@/types";
import { getCachedModels, setCachedModels } from "./redis";

// OpenRouter API
async function fetchOpenRouterModels(): Promise<AIModel[]> {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/models", {
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch OpenRouter models");
    }

    const data = await response.json();

    // Filter: only :free suffix OR models from qwen/deepseek/kimi/glm
    const filtered = data.data.filter((model: any) => {
      const id = model.id.toLowerCase();
      return (
        id.includes(":free") ||
        id.includes("qwen") ||
        id.includes("deepseek") ||
        id.includes("kimi") ||
        id.includes("glm")
      );
    });

    return filtered.map((model: any) => ({
      id: model.id,
      name: model.name || model.id,
      providerId: "openrouter",
    }));
  } catch (error) {
    console.error("Error fetching OpenRouter models:", error);
    return [];
  }
}

// Gemini API
async function fetchGeminiModels(): Promise<AIModel[]> {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch Gemini models");
    }

    const data = await response.json();

    // Filter for generation-capable models
    const filtered = data.models.filter(
      (model: any) =>
        model.supportedGenerationMethods?.includes("generateContent")
    );

    return filtered.map((model: any) => ({
      id: model.name.replace("models/", ""),
      name: model.displayName || model.name,
      providerId: "gemini",
    }));
  } catch (error) {
    console.error("Error fetching Gemini models:", error);
    return [];
  }
}

// Mistral API
async function fetchMistralModels(): Promise<AIModel[]> {
  try {
    const response = await fetch("https://api.mistral.ai/v1/models", {
      headers: {
        Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch Mistral models");
    }

    const data = await response.json();

    return data.data.map((model: any) => ({
      id: model.id,
      name: model.id,
      providerId: "mistral",
    }));
  } catch (error) {
    console.error("Error fetching Mistral models:", error);
    return [];
  }
}

// Groq API
async function fetchGroqModels(): Promise<AIModel[]> {
  try {
    const response = await fetch("https://api.groq.com/openai/v1/models", {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch Groq models");
    }

    const data = await response.json();

    return data.data.map((model: any) => ({
      id: model.id,
      name: model.id,
      providerId: "groq",
    }));
  } catch (error) {
    console.error("Error fetching Groq models:", error);
    return [];
  }
}

// Main function to get all models with caching
export async function getAllAIModels(): Promise<AIProvider[]> {
  const providers: AIProvider[] = [
    {
      id: "openrouter",
      name: "OpenRouter",
      models: [],
    },
    {
      id: "gemini",
      name: "Google Gemini",
      models: [],
    },
    {
      id: "mistral",
      name: "Mistral AI",
      models: [],
    },
    {
      id: "groq",
      name: "Groq",
      models: [],
    },
  ];

  // Fetch models for each provider (with caching)
  for (const provider of providers) {
    try {
      // Check cache first
      const cached = await getCachedModels(provider.id);
      if (cached) {
        provider.models = cached as AIModel[];
        continue;
      }

      // Fetch fresh data
      let models: AIModel[] = [];
      switch (provider.id) {
        case "openrouter":
          models = await fetchOpenRouterModels();
          break;
        case "gemini":
          models = await fetchGeminiModels();
          break;
        case "mistral":
          models = await fetchMistralModels();
          break;
        case "groq":
          models = await fetchGroqModels();
          break;
      }

      provider.models = models;

      // Cache the results
      await setCachedModels(provider.id, models);
    } catch (error) {
      console.error(`Error loading models for ${provider.id}:`, error);
    }
  }

  return providers;
}

// Get specific model info
export function getModelById(
  providers: AIProvider[],
  modelId: string,
  providerId: string
): AIModel | null {
  const provider = providers.find((p) => p.id === providerId);
  if (!provider) return null;

  const model = provider.models.find((m) => m.id === modelId);
  return model || null;
}
