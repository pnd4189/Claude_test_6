import { SearchResult } from "@/types";

export async function searchSimilarExams(query: string): Promise<SearchResult[]> {
  try {
    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        api_key: process.env.TAVILY_API_KEY,
        query: `${query} exam questions quiz practice test`,
        search_depth: "basic",
        max_results: 5,
        include_answer: false,
        include_raw_content: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Tavily API error: ${response.statusText}`);
    }

    const data = await response.json();

    return data.results.map((result: any) => ({
      title: result.title,
      url: result.url,
      snippet: result.content || result.snippet || "",
      score: result.score || 0,
    }));
  } catch (error) {
    console.error("Error searching with Tavily:", error);
    return [];
  }
}

// Extract text from search results for context enhancement
export function formatSearchResultsForContext(results: SearchResult[]): string {
  if (results.length === 0) return "";

  let context = "\n\n--- Related exam content from web search ---\n\n";

  results.forEach((result, index) => {
    context += `${index + 1}. ${result.title}\n`;
    context += `   ${result.snippet}\n\n`;
  });

  return context;
}
