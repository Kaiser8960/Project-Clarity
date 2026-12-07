import Tesseract from 'tesseract.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Extract text from an image file (PNG, JPG) using Tesseract.js OCR.
 */
export async function ocrFromImage(imagePath: string): Promise<string> {
  const result = await Tesseract.recognize(imagePath, 'eng');
  return result.data.text;
}

/**
 * Serverless-safe OCR fallback for scanned PDFs using Gemini 2.5 Flash multimodal PDF input.
 * Works on Vercel Serverless Functions without GraphicsMagick / Ghostscript binaries.
 */
async function extractScannedPdfWithGemini(fileBuffer: Buffer): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const result = await model.generateContent([
    {
      inlineData: {
        mimeType: 'application/pdf',
        data: fileBuffer.toString('base64'),
      },
    },
    'Extract and transcribe all readable text from this PDF document verbatim, preserving headings, section numbers, and paragraph breaks. Output plain text only with no commentary.',
  ]);

  return result.response.text().trim();
}

/**
 * Extract text from a PDF file.
 * 1. For digital PDFs, extracts text directly using pdf-parse.
 * 2. For scanned PDFs, tries Gemini multimodal PDF OCR (Vercel-compatible),
 *    then falls back to local pdf2pic + Tesseract.js if needed.
 */
export async function extractTextFromPdf(
  fileBuffer: Buffer,
  useOcr: boolean = false
): Promise<{ text: string; method: 'ocr' | 'digital' }> {
  if (!useOcr) {
    // Try digital text extraction first
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const pdfParse = require('pdf-parse/lib/pdf-parse.js');
      const result = await pdfParse(fileBuffer);
      if (result.text && result.text.trim().length > 50) {
        return { text: result.text, method: 'digital' };
      }
    } catch (err) {
      console.error('pdf-parse failed, falling back to OCR:', err);
    }
  }

  // Fallback 1: Serverless-compatible Gemini multimodal PDF OCR
  try {
    const geminiText = await extractScannedPdfWithGemini(fileBuffer);
    if (geminiText.length > 20) {
      return { text: geminiText, method: 'ocr' };
    }
  } catch (err) {
    console.warn('Gemini PDF OCR failed, trying local pdf2pic + Tesseract:', err);
  }

  // Fallback 2: Local OCR via pdf2pic + Tesseract.js
  try {
    const { fromBuffer } = await import('pdf2pic');
    const converter = fromBuffer(fileBuffer, {
      density: 150,
      saveFilename: 'page',
      savePath: '/tmp',
      format: 'png',
      width: 1654,
      height: 2339,
    });

    const pages = await converter.bulk(-1, { responseType: 'base64' });

    const texts: string[] = [];
    for (const page of pages) {
      if (page.base64) {
        const buffer = Buffer.from(page.base64, 'base64');
        const result = await Tesseract.recognize(buffer, 'eng');
        texts.push(result.data.text);
      }
    }

    return { text: texts.join('\n\n'), method: 'ocr' };
  } catch (err) {
    console.error('OCR extraction failed:', err);
    throw new Error('Failed to extract text from PDF');
  }
}

/**
 * Determine the word count of a text string.
 */
export function countWords(text: string): number {
  return text
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
}
