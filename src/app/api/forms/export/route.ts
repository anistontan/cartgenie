import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const shopId = searchParams.get('shopId');

    if (!shopId) {
      return NextResponse.json({ error: 'Shop ID is required' }, { status: 400 });
    }

    // Fetch all form submissions for the shop
    const { data: submissions, error } = await supabase
      .from('FormSubmission')
      .select('*')
      .eq('shopId', shopId)
      .order('createdAt', { ascending: false });

    if (error) {
      console.error('Fetch submissions error:', error);
      return NextResponse.json({ error: 'Failed to fetch submissions' }, { status: 500 });
    }

    if (!submissions || submissions.length === 0) {
      return NextResponse.json({ error: 'No submissions found' }, { status: 404 });
    }

    // Dynamically determine all unique field names across submissions
    const allFieldNames = new Set<string>();
    allFieldNames.add('Submission ID');
    allFieldNames.add('Submission Date');
    allFieldNames.add('Order ID');
    allFieldNames.add('Total Amount');

    submissions.forEach((submission) => {
      const data = submission.dataJson;
      if (data.formData) {
        Object.keys(data.formData).forEach((key) => allFieldNames.add(key));
      }
      if (data.fileUploads && Array.isArray(data.fileUploads)) {
        allFieldNames.add('File Uploads');
      }
      if (data.cartItems && Array.isArray(data.cartItems)) {
        allFieldNames.add('Cart Items');
      }
    });

    // Convert Set to Array for CSV headers
    const headers = Array.from(allFieldNames);

    // Generate CSV rows
    const csvRows: string[][] = [];
    csvRows.push(headers); // Header row

    submissions.forEach((submission) => {
      const data = submission.dataJson;
      const row: string[] = [];

      headers.forEach((header) => {
        if (header === 'Submission ID') {
          row.push(submission.id);
        } else if (header === 'Submission Date') {
          row.push(new Date(submission.createdAt).toISOString());
        } else if (header === 'Order ID') {
          row.push(data.orderId || 'N/A');
        } else if (header === 'Total Amount') {
          const total = data.cartItems?.reduce((sum: number, item: any) => {
            return sum + (item.unitPriceCents * item.qty);
          }, 0) || 0;
          row.push((total / 100).toFixed(2));
        } else if (header === 'File Uploads') {
          const files = data.fileUploads || [];
          row.push(files.map((f: any) => f.url || f.name || 'file').join('; '));
        } else if (header === 'Cart Items') {
          const items = data.cartItems || [];
          row.push(items.map((i: any) => `${i.title} x${i.qty}`).join('; '));
        } else {
          // Check in formData
          const value = data.formData?.[header];
          row.push(value !== undefined && value !== null ? String(value) : '');
        }
      });

      csvRows.push(row);
    });

    // Convert to CSV string
    const csvContent = csvRows
      .map((row) =>
        row.map((cell) => {
          // Escape double quotes and wrap in quotes if contains comma, newline, or quote
          if (cell.includes(',') || cell.includes('\n') || cell.includes('"')) {
            return `"${cell.replace(/"/g, '""')}"`;
          }
          return cell;
        }).join(',')
      )
      .join('\n');

    // Return CSV file
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="form-submissions-${shopId}-${Date.now()}.csv"`,
      },
    });
  } catch (error: any) {
    console.error('Export CSV error:', error);
    return NextResponse.json({ error: error.message || 'Failed to export CSV' }, { status: 500 });
  }
}


