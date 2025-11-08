import { NextResponse } from "next/server";
import { getAllAIModels } from "@/lib/ai-providers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const providers = await getAllAIModels();
    return NextResponse.json({ providers });
  } catch (error) {
    console.error("Error fetching models:", error);
    return NextResponse.json(
      { error: "Failed to fetch models" },
      { status: 500 }
    );
  }
}
