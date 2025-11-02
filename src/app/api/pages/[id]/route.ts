import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const { sectionsJson, isPublished, metadataJson } = await req.json();

    const now = new Date().toISOString();

    const updateData: any = {
      updatedAt: now,
    };

    if (sectionsJson !== undefined) {
      updateData.sectionsJson = sectionsJson;
    }

    if (isPublished !== undefined) {
      updateData.isPublished = isPublished;
    }

    if (metadataJson !== undefined) {
      updateData.metadataJson = metadataJson;
    }

    const { data, error } = await supabase
      .from('Page')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Update page error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ page: data });
  } catch (error: any) {
    console.error('Update page error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update page' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    const { error } = await supabase
      .from('Page')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Delete page error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: 'Page deleted successfully' });
  } catch (error: any) {
    console.error('Delete page error:', error);
    return NextResponse.json({ error: error.message || 'Failed to delete page' }, { status: 500 });
  }
}

