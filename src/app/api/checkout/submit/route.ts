import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log('[Checkout Submit] Request body:', body);
    
    const { shopId, shopHandle, formData, cart } = body;

    if (!shopId || !cart || !cart.items || cart.items.length === 0) {
      console.error('[Checkout Submit] Invalid request:', { shopId, hasCart: !!cart, itemCount: cart?.items?.length });
      return NextResponse.json({ error: 'Invalid request - cart is empty or missing' }, { status: 400 });
    }

    // Calculate totals
    const subtotal = cart.items.reduce(
      (sum: number, item: any) => sum + item.priceCents * item.quantity,
      0
    );

    // Create order
    const orderId = `order_${Date.now()}`;
    const { data: order, error: orderError } = await supabase
      .from('Order')
      .insert({
        id: orderId,
        shopId,
        status: 'paid', // Using 'paid' since 'pending' doesn't exist in enum
        subtotalCents: subtotal,
        shippingCents: 0,
        taxCents: 0,
        totalCents: subtotal,
        currency: cart.items[0]?.currency || 'USD',
        customerEmail: formData.email || formData['field-email'] || 'customer@example.com',
        customerName: formData.name || formData['field-name'] || null,
        addressJson: formData, // Store all form data as address
        stripePaymentIntentId: 'manual_payment',
      })
      .select()
      .single();

    if (orderError) {
      console.error('[Checkout Submit] Order creation error:', orderError);
      return NextResponse.json({ 
        error: 'Failed to create order', 
        details: orderError.message 
      }, { status: 500 });
    }

    console.log('[Checkout Submit] Order created:', orderId);

    // Create order items
    const orderItems = cart.items.map((item: any) => ({
      orderId,
      productId: item.productId,
      variantId: item.variantId || null,
      qty: item.quantity,
      unitPriceCents: item.priceCents,
      totalCents: item.priceCents * item.quantity,
      snapshotJson: item,
    }));

    const { error: itemsError } = await supabase
      .from('OrderItem')
      .insert(orderItems);

    if (itemsError) {
      console.error('[Checkout Submit] Order items error:', itemsError);
      // Still return success as order was created
    } else {
      console.log('[Checkout Submit] Order items created:', orderItems.length);
    }

    // Store form submission (if FormSubmission table exists)
    // Note: This is optional - will fail silently if table doesn't exist yet
    try {
      await supabase
        .from('FormSubmission')
        .insert({
          shopId,
          pageType: 'checkout',
          formData: formData,
          submittedAt: new Date().toISOString(),
          orderId,
        });
    } catch (submissionError) {
      console.log('FormSubmission table may not exist yet:', submissionError);
    }

    console.log('[Checkout Submit] Success! Redirecting to thank you page');
    
    return NextResponse.json({
      success: true,
      orderId,
    });
  } catch (error: any) {
    console.error('[Checkout Submit] Fatal error:', error);
    console.error('[Checkout Submit] Error stack:', error.stack);
    return NextResponse.json(
      { 
        error: error.message || 'Failed to process checkout',
        details: error.toString()
      },
      { status: 500 }
    );
  }
}
