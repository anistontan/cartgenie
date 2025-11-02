import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { shopId, pageId, sectionId, data } = await req.json();

    if (!shopId || !data) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Generate unique ID
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 15);
    const submissionId = `sub_${timestamp}${random}`;

    const now = new Date().toISOString();

    const { data: submission, error } = await supabase
      .from('FormSubmission')
      .insert({
        id: submissionId,
        shopId,
        pageId: pageId || null,
        sectionId: sectionId || null,
        dataJson: data,
        createdAt: now,
      })
      .select()
      .single();

    if (error) {
      console.error('Create form submission error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ submission, message: 'Form submitted successfully' });
  } catch (error: any) {
    console.error('Create form submission error:', error);
    return NextResponse.json({ error: error.message || 'Failed to submit form' }, { status: 500 });
  }
}


