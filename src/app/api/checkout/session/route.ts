import { NextRequest, NextResponse } from 'next/server';
import { getCart, getCartTotal, clearCart } from '@/lib/cart';
import { createCheckoutSessionForShop } from '@/lib/stripe';
import { supabase } from '@/lib/supabase';
import { log } from '@/lib/logger';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const shopId = formData.get('shopId') as string;
    const shopHandle = formData.get('shopHandle') as string;

    if (!shopId || !shopHandle) {
      return NextResponse.json({ error: 'Missing shop information' }, { status: 400 });
    }

    // Get cart
    const cart = getCart();
    if (!cart || cart.shopId !== shopId || cart.items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    // Get shop and integration
    const { data: shop } = await supabase
      .from('Shop')
      .select('*')
      .eq('id', shopId)
      .single();

    if (!shop) {
      return NextResponse.json({ error: 'Shop not found' }, { status: 404 });
    }

    const { data: integration } = await supabase
      .from('Integration')
      .select('*')
      .eq('shopId', shopId)
      .eq('type', 'stripe')
      .single();

    if (!integration) {
      // For MVP/testing: use platform account if no connected account
      // In production, you'd require shop owners to connect their own Stripe
      return NextResponse.json(
        { error: 'Shop has not connected Stripe payments yet. Please contact the shop owner.' },
        { status: 400 }
      );
    }

    if (integration.onboardingStatus !== 'complete') {
      return NextResponse.json(
        { error: 'Shop is still setting up payments. Please try again later.' },
        { status: 400 }
      );
    }

    // Create Stripe Checkout session
    const baseUrl = process.env.APP_BASE_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const successUrl = `${baseUrl}/${shopHandle}/thank-you?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${baseUrl}/${shopHandle}/cart`;

    const lines = cart.items.map((item) => ({
      name: item.title,
      amountUnitCents: item.priceCents,
      quantity: item.quantity,
      productId: item.productId,
      variantId: item.variantId,
    }));

    const checkoutUrl = await createCheckoutSessionForShop({
      shopId,
      connectedAccountId: integration.externalAccountId,
      successUrl,
      cancelUrl,
      currency: cart.items[0].currency.toLowerCase(),
      lines,
    });

    log.info('Created Stripe Checkout session', { shopId, itemCount: cart.items.length });

    // Redirect to Stripe Checkout
    return NextResponse.redirect(checkoutUrl, 303);
  } catch (error) {
    log.error('Error creating checkout session', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}

