import { RiskResult } from '@/types';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Primary model + automatic fallback models when free-tier 503/429 spikes happen
const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];

function isRetryableGeminiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('Service Unavailable') ||
    msg.includes('overloaded') ||
    msg.includes('RESOURCE_EXHAUSTED')
  );
}

async function generateWithFallback(
  parts: any[],
  generationConfig: { temperature: number; maxOutputTokens: number }
): Promise<string> {
  let lastError: unknown;

  for (const modelName of GEMINI_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent({
          contents: [{ role: 'user', parts }],
          generationConfig,
        });
        return result.response.text();
      } catch (err) {
        lastError = err;
        console.warn(`[Gemini] ${modelName} attempt ${attempt + 1} failed:`, (err as Error)?.message);
        if (!isRetryableGeminiError(err)) {
          // Non-capacity error on a fallback model: try next model if 404/unsupported, else rethrow
          const msg = err instanceof Error ? err.message : '';
          if (msg.includes('404') || msg.includes('not found')) {
            break;
          }
          throw err;
        }
        // Brief backoff before retrying or moving to fallback model
        await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
      }
    }
  }

  throw lastError;
}

const systemPrompt = `
You are a legal contract risk analysis engine.
Analyze the provided contract text and identify risky clauses.

Return ONLY a valid JSON array of objects. No markdown, no preamble.

Each item in the array must have:
{
  "clause_text": "exact quote from the contract",
  "clause_reference": "section number if present, else null",
  "risk_type": "one of: auto-renewal | ip-ownership | liability-cap | unilateral-change | asymmetric-termination | confidentiality | data-privacy | other",
  "severity": "high | medium | low",
  "explanation": "plain English explanation of why this is risky (2-3 sentences), followed by a concise 1-sentence practical suggestion on what to negotiate or verify."
}

Flag genuine legal risks across high, medium, and low severities where present.
`;

const crossDocInstruction = `
CRITICAL — CROSS-DOCUMENT CONFLICT CHECK:
Compare every factual claim in the contract against the linked supporting document(s) (both text and any attached document images).
Carefully check for discrepancies in:
- Names, middle initials, or party identities
- Government ID / Driver's License numbers, restriction codes, or expiration dates
- Dates of birth or residential/business addresses
- Monetary amounts, pricing, repair obligations, or term dates

For EVERY discrepancy found, you MUST add an item to the JSON array with:
{
  "clause_text": "exact quote of the conflicting contract clause",
  "clause_reference": "section number if present",
  "risk_type": "cross-document-conflict",
  "severity": "high",
  "explanation": "Clearly state what the contract says versus what the linked document actually shows.",
  "conflicting_document": "EXACT filename of the linked document as given in brackets",
  "conflicting_reference": "field or section in the linked document"
}
`;

export interface LinkedDocumentInput {
  name: string;
  text: string;
  imageBase64?: string;
  mimeType?: string;
}

export async function analyzeContract(
  contractText: string,
  linkedDocuments: LinkedDocumentInput[] = []
): Promise<RiskResult[]> {
  const userPrompt = `
CONTRACT TEXT:
${contractText}

${
  linkedDocuments.length > 0
    ? `
LINKED SUPPORTING DOCUMENTS (compare carefully against the contract for cross-document conflicts):
${linkedDocuments
  .map(
    (d, i) =>
      `[Document ${i + 1}: ${d.name}]\n${
        d.text?.trim()
          ? d.text
          : '(See attached image of this document below to read all fields directly.)'
      }`
  )
  .join('\n\n')}

${crossDocInstruction}
`
    : ''
}
`;

  // Build multimodal parts: text prompt + any linked image documents so Gemini Vision reads IDs/scans directly
  const parts: any[] = [{ text: systemPrompt + '\n\n' + userPrompt }];
  for (const doc of linkedDocuments) {
    if (doc.imageBase64 && doc.mimeType) {
      parts.push({ text: `Attached image for linked document "${doc.name}":` });
      parts.push({
        inlineData: {
          mimeType: doc.mimeType,
          data: doc.imageBase64,
        },
      });
    }
  }

  try {
    const rawText = await generateWithFallback(parts, {
      temperature: 0.1,
      maxOutputTokens: 8192,
    });

    if (!rawText) {
      console.error('No text in Gemini response');
      return [];
    }

    try {
      const cleaned = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const risks: RiskResult[] = JSON.parse(cleaned);
      return risks;
    } catch (parseErr) {
      console.error('Standard JSON Parse failed due to AI truncation. Attempting fault-tolerant recovery...');

      const risks: RiskResult[] = [];
      const regex = /\{[^{}]*?"clause_text"[^{}]*?"risk_type"[^{}]*?\}/g;
      const matches = rawText.match(regex);
      if (matches) {
        for (const match of matches) {
          try {
            const risk = JSON.parse(match);
            if (risk.clause_text && risk.risk_type) {
              risks.push(risk as RiskResult);
            }
          } catch {
            // Ignore partial matches
          }
        }
      }

      console.log(`Recovered ${risks.length} risks from truncated JSON mode.`);
      if (risks.length > 0) return risks;

      const lowerText = rawText.toLowerCase();
      if (lowerText.includes('no risk') || lowerText.includes('0 risk')) {
        return [];
      }

      throw parseErr;
    }
  } catch (err: any) {
    console.error('Failed to analyze contract with Gemini:', err);
    if (isRetryableGeminiError(err)) {
      throw new Error('Google Gemini API is temporarily overloaded (503). All fallback models were tried — please retry in a moment.');
    }
    throw err;
  }
}

/**
 * Scans OCR'd document text (and optional image) for an expiration or validity date.
 * Returns the date in YYYY-MM-DD format, or null if none is found.
 */
export async function extractExpiryDate(
  text: string,
  imageBuffer?: Buffer,
  mimeType?: string
): Promise<string | null> {
  try {
    const prompt = `You are a document data extraction assistant.
Read the following text extracted from a scanned document (e.g. an ID, license, permit, or contract).
If an image is attached, rely heavily on the image to find the expiration date.

Your only task: find the expiration date, validity date, or "valid until" date if one exists.

Rules:
- Return ONLY a valid date in the format: YYYY-MM-DD
- If no expiration date is present, return exactly: null
- Do not return any explanation, markdown, or extra text. Just the date string or the word null.

DOCUMENT TEXT:
${text}`;

    const parts: any[] = [{ text: prompt }];

    if (imageBuffer && mimeType) {
      parts.unshift({
        inlineData: {
          data: imageBuffer.toString('base64'),
          mimeType,
        },
      });
    }

    const raw = (
      await generateWithFallback(parts, { temperature: 0, maxOutputTokens: 256 })
    ).trim();

    console.log('[extractExpiryDate] Raw Gemini response:', JSON.stringify(raw));

    if (!raw || raw.toLowerCase() === 'null') return null;

    const dateRegex = /\d{4}-\d{2}-\d{2}/;
    const match = raw.match(dateRegex);
    if (match) return match[0];

    const parsed = new Date(raw);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().split('T')[0];
    }

    return null;
  } catch (err) {
    console.warn('Expiry date extraction skipped:', (err as Error).message);
    return null;
  }
}
