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
      return NextResponse.json({ error: 'You do not have permission to delete contracts' }, { status: 403 });
    }

    // Verify org / ownership
    const { data: contract } = await supabase
      .from('contracts')
      .select('file_path, user_id, org_id')
      .eq('id', id)
      .single();

    if (!contract) {
      return NextResponse.json({ error: 'Contract not found' }, { status: 404 });
    }

    if (membership) {
      const sameOrg = contract.org_id && contract.org_id === membership.orgId;
      const isOwner = contract.user_id === user.id;
      if (!sameOrg && !isOwner) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      if (membership.role !== 'admin' && !isOwner && !hasPermission(membership, 'view_all_contracts')) {
        return NextResponse.json(
          { error: 'You do not have permission to delete contracts uploaded by other members' },
          { status: 403 }
        );
      }
    } else if (contract.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Delete analyzed clauses & graph edges
    await supabase.from('contract_clauses').delete().eq('contract_id', id);
    await supabase.from('graph_edges').delete().eq('source_id', id);

    // Delete document links
    await supabase.from('contract_documents').delete().eq('contract_id', id);

    // Delete from storage
    if (contract.file_path) {
      await supabase.storage.from('contracts').remove([contract.file_path]);
    }

    // Delete the contract row
    const { error } = await supabase.from('contracts').delete().eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Contract delete error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
