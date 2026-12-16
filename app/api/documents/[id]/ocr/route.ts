import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { extractTextFromPdf, ocrFromImage, countWords } from '@/lib/ocr';
import { chunkText } from '@/lib/embeddings';
import { extractExpiryDate } from '@/lib/gemini';
import { getUserMembership } from '@/lib/permissions';

export const maxDuration = 60;

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get document record
    const { data: doc, error: docError } = await supabase
      .from('documents')
      .select('*')
      .eq('id', id)
      .single();

    if (docError || !doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Update status to processing
    await supabase
      .from('documents')
      .update({ ocr_status: 'processing' })
      .eq('id', id);

    // Download file from storage
    const { data: fileData, error: downloadError } = await supabase.storage
      .from('documents')
      .download(doc.file_path);

    if (downloadError || !fileData) {
      await supabase.from('documents').update({ ocr_status: 'failed' }).eq('id', id);
      return NextResponse.json({ error: 'Failed to download file' }, { status: 500 });
    }

    const buffer = Buffer.from(await fileData.arrayBuffer());
    let extractedText = '';
    let extractionMethod: 'ocr' | 'digital' = 'digital';

    try {
      if (doc.file_type === 'pdf') {
        const result = await extractTextFromPdf(buffer);
        extractedText = result.text;
        extractionMethod = result.method;
      } else {
        // Image files — direct OCR
        extractedText = await ocrFromImage(buffer as unknown as string);
        extractionMethod = 'ocr';
      }
    } catch (err) {
      console.error('Text extraction failed:', err);
      await supabase.from('documents').update({ ocr_status: 'failed' }).eq('id', id);
      return NextResponse.json({ error: 'Text extraction failed' }, { status: 500 });
    }

    // Chunk the text and store with embeddings
    const chunks = chunkText(extractedText);

    // Run expiry date extraction in parallel with chunking (non-blocking)
    // Pass the image buffer to Gemini Vision if it's an image
    const mimeType = doc.file_type === 'png' ? 'image/png' : doc.file_type === 'jpg' ? 'image/jpeg' : undefined;
    const expiryDatePromise = extractExpiryDate(
      extractedText,
      mimeType ? buffer : undefined,
      mimeType
    );

    // Delete existing chunks
    await supabase.from('document_chunks').delete().eq('document_id', id);

    const membership = await getUserMembership();

    for (let i = 0; i < chunks.length; i++) {
      // Embeddings disabled: DB column is vector(768) while gemini-embedding-001 returns 3072 dims.
      // Passing null guarantees document_chunks always saves reliably for cross-document analysis.
      const { error: chunkError } = await supabase.from('document_chunks').insert({
        user_id: user.id,
        org_id: membership?.orgId ?? doc.org_id ?? null,
        document_id: id,
        chunk_text: chunks[i],
        chunk_index: i,
        embedding: null,
      });

      if (chunkError) {
        console.error(`[OCR] Failed to insert chunk ${i} for document ${id}:`, chunkError.message);
      }
    }

    // Resolve expiry date (already running in parallel)
    const expiryDate = await expiryDatePromise;
    if (expiryDate) {
      console.log(`[OCR] Auto-detected expiry date for document ${id}: ${expiryDate}`);
    }

    // Update document with extraction results
    await supabase
      .from('documents')
      .update({
        extraction_method: extractionMethod,
        ocr_status: 'done',
        word_count: countWords(extractedText),
        ...(expiryDate ? { expiry_date: expiryDate } : {}),
      })
      .eq('id', id);

    return NextResponse.json({
      method: extractionMethod,
      chunks: chunks.length,
      wordCount: countWords(extractedText),
      expiryDate,
    });
  } catch (err) {
    console.error('OCR error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
