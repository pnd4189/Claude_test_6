import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { anonymousRateLimit, authenticatedRateLimit } from "@/lib/redis";
import { generateQuestions } from "@/lib/question-generator";
import { GenerationRequest } from "@/types";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    // Get session
    const session = await getServerSession(authOptions);

    // Rate limiting
    const identifier = session?.user?.email ||
      request.headers.get("x-forwarded-for") ||
      "anonymous";

    const rateLimit = session?.user
      ? authenticatedRateLimit
      : anonymousRateLimit;

    const { success, limit, remaining, reset } = await rateLimit.limit(identifier);

    if (!success) {
      return NextResponse.json(
        {
          error: "Rate limit exceeded",
          limit,
          remaining: 0,
          reset,
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": limit.toString(),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": reset.toString(),
          },
        }
      );
    }

    // Parse request body
    const body: GenerationRequest = await request.json();

    // Validate input
    if (!body.text || body.text.length === 0) {
      return NextResponse.json(
        { error: "Text is required" },
        { status: 400 }
      );
    }

    if (body.text.length > 10000) {
      return NextResponse.json(
        { error: "Text exceeds maximum length of 10,000 characters" },
        { status: 400 }
      );
    }

    if (!body.modelId || !body.providerId) {
      return NextResponse.json(
        { error: "Model ID and Provider ID are required" },
        { status: 400 }
      );
    }

    // Generate questions
    const questions = await generateQuestions(body);

    return NextResponse.json(
      {
        questions,
        rateLimit: {
          limit,
          remaining,
          reset,
        },
      },
      {
        headers: {
          "X-RateLimit-Limit": limit.toString(),
          "X-RateLimit-Remaining": remaining.toString(),
          "X-RateLimit-Reset": reset.toString(),
        },
      }
    );
  } catch (error: any) {
    console.error("Error generating questions:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate questions" },
      { status: 500 }
    );
  }
}
