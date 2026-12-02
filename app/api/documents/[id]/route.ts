import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { getUserMembership, hasPermission } from '@/lib/permissions';

export async function DELETE(
  _request: NextRequest,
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

    // Permission check — staff must have delete_records enabled
    const membership = await getUserMembership();
    if (membership && !hasPermission(membership, 'delete_records')) {
      return NextResponse.json(
        { error: 'You do not have permission to delete documents' },
        { status: 403 }
      );
    }

    // Fetch document to verify org / ownership
    const { data: doc } = await supabase
      .from('documents')
      .select('id, file_path, user_id, org_id')
      .eq('id', id)
      .single();

    if (!doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    if (membership) {
      const sameOrg = doc.org_id && doc.org_id === membership.orgId;
      const isOwner = doc.user_id === user.id;
      if (!sameOrg && !isOwner) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      if (membership.role !== 'admin' && !isOwner && !hasPermission(membership, 'view_all_contracts')) {
        return NextResponse.json(
          { error: 'You do not have permission to delete documents uploaded by other members' },
          { status: 403 }
        );
      }
    } else if (doc.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Clean up dependent records
    await supabase.from('document_chunks').delete().eq('document_id', id);
    await supabase.from('contract_documents').delete().eq('document_id', id);
    await supabase.from('graph_edges').delete().eq('target_id', id);

    // Delete file from storage
    if (doc.file_path) {
      await supabase.storage.from('documents').remove([doc.file_path]);
    }

    // Delete document row
    const { error } = await supabase.from('documents').delete().eq('id', id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Document delete error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
