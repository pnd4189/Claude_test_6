// PDF parsing utility for Node.js environment
// This will be used in API routes

export async function parsePDFBuffer(buffer: Buffer): Promise<string> {
  try {
    // Dynamic import for server-side only
    const pdfParse = require("pdf-parse");
    const data = await pdfParse(buffer);
    return data.text;
  } catch (error) {
    console.error("Error parsing PDF:", error);
    throw new Error("Failed to parse PDF file");
  }
}

export function validatePDFSize(size: number): boolean {
  const maxSize = 5 * 1024 * 1024; // 5MB
  return size <= maxSize;
}
