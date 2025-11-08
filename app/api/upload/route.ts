import { NextRequest, NextResponse } from "next/server";
import { parsePDFBuffer, validatePDFSize } from "@/lib/pdf-parser";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Validate file type
    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files are allowed" },
        { status: 400 }
      );
    }

    // Validate file size
    if (!validatePDFSize(file.size)) {
      return NextResponse.json(
        { error: "File size exceeds 5MB limit" },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Parse PDF
    const text = await parsePDFBuffer(buffer);

    if (!text || text.trim().length === 0) {
      return NextResponse.json(
        { error: "No text content found in PDF" },
        { status: 400 }
      );
    }

    // Limit to 10,000 characters
    const truncatedText = text.substring(0, 10000);

    return NextResponse.json({
      text: truncatedText,
      originalLength: text.length,
      truncated: text.length > 10000,
    });
  } catch (error) {
    console.error("Error processing PDF:", error);
    return NextResponse.json(
      { error: "Failed to process PDF" },
      { status: 500 }
    );
  }
}
