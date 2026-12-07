import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { NextRequest, NextResponse } from 'next/server';
import { getUserMembership, hasPermission } from '@/lib/permissions';

export async function GET(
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

    const membership = await getUserMembership();
    const admin = createAdminClient();

    // Verify contract exists and user is authorized to view it
    const { data: contract, error: contractError } = await admin
      .from('contracts')
      .select('id, user_id, org_id')
      .eq('id', id)
      .single();

    if (contractError || !contract) {
      return NextResponse.json({ error: 'Contract not found' }, { status: 404 });
    }

    if (membership) {
      const sameOrg = contract.org_id && contract.org_id === membership.orgId;
      const isOwner = contract.user_id === user.id;
      if (!sameOrg && !isOwner) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      if (
        membership.role !== 'admin' &&
        !isOwner &&
        !hasPermission(membership, 'view_all_contracts')
      ) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    } else if (contract.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch clauses via admin client so legacy clauses with org_id=null on org contracts
    // remain visible to authorized staff members.
    const { data: clauses, error } = await admin
      .from('contract_clauses')
      .select('*')
      .eq('contract_id', id)
      .order('created_at', { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Self-heal: backfill missing org_id on legacy clauses so RLS-scoped queries
    // (/contracts "Analyzed" badge and /graph) pick them up automatically too.
    if (contract.org_id && clauses?.some((c) => !c.org_id)) {
      await admin
        .from('contract_clauses')
        .update({ org_id: contract.org_id })
        .eq('contract_id', id)
        .is('org_id', null);
    }

    return NextResponse.json({ clauses: clauses || [] });
  } catch (err) {
    console.error('Get risks error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
