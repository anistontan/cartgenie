import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    // In production, you'd verify auth here and filter by user's shops
    const { searchParams } = new URL(req.url);
    const shopId = searchParams.get('shopId');

    let query = supabase
      .from('Order')
      .select('*, OrderItem(*)');
    
    if (shopId) {
      query = query.eq('shopId', shopId);
    }

    const { data: orders } = await query.order('createdAt', { ascending: false });

    if (!orders) {
      return new NextResponse('No orders found', { status: 404 });
    }

    // Build CSV
    const csvRows = [
      'Order ID,Date,Customer Name,Customer Email,Status,Items,Quantity,Subtotal,Shipping,Tax,Total,Currency'
    ];

    for (const order of orders) {
      const items = Array.isArray(order.OrderItem) 
        ? order.OrderItem.map((item: any) => item.snapshotJson?.title || 'Product').join('; ')
        : '';
      const totalQty = Array.isArray(order.OrderItem)
        ? order.OrderItem.reduce((sum: number, item: any) => sum + (item.qty || 0), 0)
        : 0;

      csvRows.push([
        order.id,
        new Date(order.createdAt).toLocaleString(),
        order.customerName || '',
        order.customerEmail,
        order.status,
        items,
        totalQty,
        (order.subtotalCents / 100).toFixed(2),
        (order.shippingCents / 100).toFixed(2),
        (order.taxCents / 100).toFixed(2),
        (order.totalCents / 100).toFixed(2),
        order.currency,
      ].map(val => `"${String(val).replace(/"/g, '""')}"`).join(','));
    }

    const csv = csvRows.join('\n');

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="orders-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error('Error exporting orders:', error);
    return new NextResponse('Export failed', { status: 500 });
  }
}

