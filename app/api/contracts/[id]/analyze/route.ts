import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { analyzeContract, type LinkedDocumentInput } from '@/lib/gemini';
import { getUserMembership, hasPermission } from '@/lib/permissions';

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

    // Permission check — staff must have run_analysis enabled
    const membership = await getUserMembership();
    if (membership && !hasPermission(membership, 'run_analysis')) {
      return NextResponse.json({ error: 'You do not have permission to run analysis' }, { status: 403 });
    }

    // Get contract text
    const { data: contract, error: contractError } = await supabase
      .from('contracts')
      .select('*')
      .eq('id', id)
      .single();

    if (contractError || !contract) {
      return NextResponse.json({ error: 'Contract not found' }, { status: 404 });
    }

    // Enforce view_all_contracts scoping on analysis as well
    if (
      membership &&
      membership.role !== 'admin' &&
      !hasPermission(membership, 'view_all_contracts') &&
      contract.user_id !== user.id
    ) {
      return NextResponse.json(
        { error: 'You do not have permission to access this contract' },
        { status: 403 }
      );
    }

    if (!contract.raw_text) {
      return NextResponse.json(
        { error: 'No text extracted from contract' },
        { status: 400 }
      );
    }

    // Get linked documents, their extracted text, AND inline image data for image-based docs (e.g. Driver's License)
    const { data: linkedDocs } = await supabase
      .from('contract_documents')
      .select('document_id')
      .eq('contract_id', id);

    const linkedDocumentInputs: LinkedDocumentInput[] = [];
    const linkedDocRecords: { id: string; name: string }[] = [];

    if (linkedDocs && linkedDocs.length > 0) {
      const docIds = linkedDocs.map((d) => d.document_id);
      const { data: documents } = await supabase
        .from('documents')
        .select('id, name, file_type, file_path')
        .in('id', docIds);

      if (documents) {
        for (const doc of documents) {
          linkedDocRecords.push({ id: doc.id, name: doc.name });

          const { data: chunks } = await supabase
            .from('document_chunks')
            .select('chunk_text')
            .eq('document_id', doc.id)
            .order('chunk_index', { ascending: true });

          const text = chunks ? chunks.map((c) => c.chunk_text).join('\n\n') : '';

          // For image documents (JPG/PNG), also attach the image directly so Gemini Vision
          // can accurately read IDs/licenses even when local Tesseract OCR was noisy.
          let imageBase64: string | undefined;
          let mimeType: string | undefined;
          if (doc.file_path && (doc.file_type === 'jpg' || doc.file_type === 'jpeg' || doc.file_type === 'png')) {
            try {
              const { data: imgBlob } = await supabase.storage
                .from('documents')
                .download(doc.file_path);
              if (imgBlob) {
                const buf = Buffer.from(await imgBlob.arrayBuffer());
                imageBase64 = buf.toString('base64');
                mimeType = doc.file_type === 'png' ? 'image/png' : 'image/jpeg';
              }
            } catch (imgErr) {
              console.warn(`[Analyze] Could not attach image for ${doc.name}:`, imgErr);
            }
          }

          linkedDocumentInputs.push({ name: doc.name, text, imageBase64, mimeType });
        }
      }
    }

    // Analyze with Gemini (multimodal when image documents are linked)
    const risks = await analyzeContract(contract.raw_text, linkedDocumentInputs);

    // Delete existing clauses for this contract
    await supabase
      .from('contract_clauses')
      .delete()
      .eq('contract_id', id);

    // Delete only previous AI conflict edges to prevent duplication while preserving 'linked' edges (SR11)
    await supabase
      .from('graph_edges')
      .delete()
      .eq('source_type', 'contract')
      .eq('source_id', id)
      .eq('edge_type', 'conflict');

    // Store each risk as a contract_clause.
    // Embeddings are optional — if the embedding API fails, we still save the clause.
    // Severity is forced to lowercase to satisfy Supabase column constraints.
    for (const risk of risks) {
      // Embeddings disabled: DB column is vector(768) but model returns 3072 dims.
      // Re-enable after a proper migration. Clause data saves fine without it.
      const embedding = null;

      const { error: insertError } = await supabase.from('contract_clauses').insert({
        user_id: user.id,
        org_id: membership?.orgId ?? null,
        contract_id: id,
        clause_text: risk.clause_text,
        clause_reference: risk.clause_reference,
        risk_type: risk.risk_type,
        severity: (risk.severity || 'low').toLowerCase(),
        explanation: risk.explanation,
        embedding,
      });

      if (insertError) {
        console.error('Failed to insert clause:', insertError.message, '| risk:', risk.risk_type);
      }

      // Create conflict graph edges for cross-document conflicts (with fuzzy filename matching)
      if (risk.risk_type === 'cross-document-conflict') {
        const targetName = (risk.conflicting_document || '').toLowerCase();
        let matchedDoc = linkedDocRecords.find(
          (d) =>
            d.name.toLowerCase() === targetName ||
            (targetName && d.name.toLowerCase().includes(targetName)) ||
            (targetName && targetName.includes(d.name.toLowerCase()))
        );
        // If only one document is linked, fall back to it so the conflict edge is never dropped
        if (!matchedDoc && linkedDocRecords.length === 1) {
          matchedDoc = linkedDocRecords[0];
        }

        if (matchedDoc) {
          await supabase.from('graph_edges').insert({
            user_id: user.id,
            org_id: membership?.orgId ?? null,
            source_type: 'contract',
            source_id: id,
            target_type: 'document',
            target_id: matchedDoc.id,
            edge_type: 'conflict',
            conflict_description: risk.explanation,
          });
        }
      }
    }

    return NextResponse.json({ risks, count: risks.length }, { status: 200 });
  } catch (err: any) {
    console.error('Contract analysis error:', err);
    
    // Pass specific error messages (like 503 timeouts) to frontend
    const msg = err.message || 'Internal server error';
    const errorStatus = msg.includes('Google Gemini API') ? 503 : 500;
    
    return NextResponse.json(
      { error: msg },
      { status: errorStatus }
    );
  }
}
