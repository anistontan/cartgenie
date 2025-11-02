import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const shopId = searchParams.get('shopId');

    if (!shopId) {
      return NextResponse.json({ error: 'shopId required' }, { status: 400 });
    }

    // Fetch all submissions for this shop
    const { data: submissions, error } = await supabase
      .from('FormSubmission')
      .select('*, Order(*)')
      .eq('shopId', shopId)
      .order('submittedAt', { ascending: false });

    if (error) {
      console.error('Error fetching submissions:', error);
      return NextResponse.json({ error: 'Failed to fetch submissions' }, { status: 500 });
    }

    if (!submissions || submissions.length === 0) {
      return new NextResponse('No submissions found', {
        status: 200,
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': 'attachment; filename="submissions.csv"',
        },
      });
    }

    // Collect all unique field keys across all submissions
    const allFieldKeys = new Set<string>();
    submissions.forEach((sub: any) => {
      Object.keys(sub.formData || {}).forEach(key => allFieldKeys.add(key));
    });

    // Build CSV header
    const staticHeaders = ['Submission ID', 'Order ID', 'Order Total', 'Submitted At'];
    const dynamicHeaders = Array.from(allFieldKeys);
    const csvHeaders = [...staticHeaders, ...dynamicHeaders].join(',');

    // Build CSV rows
    const csvRows = submissions.map((sub: any) => {
      const staticValues = [
        sub.id,
        sub.orderId || 'N/A',
        sub.Order ? `$${(sub.Order.totalCents / 100).toFixed(2)}` : 'N/A',
        new Date(sub.submittedAt).toLocaleString(),
      ];

      const dynamicValues = dynamicHeaders.map(key => {
        const value = sub.formData?.[key] || '';
        // Escape commas and quotes in CSV
        return typeof value === 'string' && (value.includes(',') || value.includes('"'))
          ? `"${value.replace(/"/g, '""')}"`
          : value;
      });

      return [...staticValues, ...dynamicValues].join(',');
    });

    const csv = [csvHeaders, ...csvRows].join('\n');

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="submissions.csv"',
      },
    });
  } catch (error: any) {
    console.error('Export error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


