import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { countWords, extractTextFromPdf } from '@/lib/ocr';
import { extractExpiryDate } from '@/lib/gemini';
import { getUserMembership, hasPermission } from '@/lib/permissions';

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check — staff must have upload_contracts enabled
    const membership = await getUserMembership();
    if (membership && !hasPermission(membership, 'upload_contracts')) {
      return NextResponse.json({ error: 'You do not have permission to upload contracts' }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // SR10: Server-side file type and 20 MB size enforcement
    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      return NextResponse.json(
        { error: 'Unsupported file type. Contracts must be uploaded as PDF files.' },
        { status: 400 }
      );
    }

    if (file.size > 20 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File too large. Maximum contract size is 20 MB.' },
        { status: 400 }
      );
    }

    // Read the file buffer FIRST before uploading to Supabase, 
    // otherwise the stream gets consumed and arrayBuffer() returns empty/fails.
    const buffer = Buffer.from(await file.arrayBuffer());

    // Extract text from PDF (with OCR fallback for scanned docs) BEFORE persisting
    let rawText = '';
    try {
      const extractResult = await extractTextFromPdf(buffer);
      rawText = extractResult.text;
    } catch (err) {
      console.error('PDF text extraction failed:', err);
      rawText = '';
    }

    // SR13: Reject uploads where text extraction yields empty/null text
    if (!rawText || rawText.trim().length === 0) {
      return NextResponse.json(
        {
          error:
            'No readable text could be extracted from this PDF. Please upload a clearer scan or a digital PDF.',
        },
        { status: 422 }
      );
    }

    // Upload to Supabase Storage only after validation & extraction succeed
    const fileName = `${user.id}/${crypto.randomUUID()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from('contracts')
      .upload(fileName, buffer, { contentType: 'application/pdf' });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const wordCount = countWords(rawText);

    // Extract expiry date using Gemini
    let expiryDate = null;
    if (rawText) {
      try {
        expiryDate = await extractExpiryDate(rawText);
        if (expiryDate) {
          console.log(`[Contract Upload] Auto-detected expiry date: ${expiryDate}`);
        }
      } catch (err) {
        console.error('Failed to extract expiry date from contract:', err);
      }
    }

    // Insert contract record
    const { data: contract, error: insertError } = await supabase
      .from('contracts')
      .insert({
        user_id: user.id,
        org_id: membership?.orgId ?? null,
        name: file.name,
        file_path: fileName,
        raw_text: rawText,
        word_count: wordCount,
        ...(expiryDate ? { expiry_date: expiryDate } : {}),
      })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({ contract }, { status: 201 });
  } catch (err) {
    console.error('Contract upload error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
