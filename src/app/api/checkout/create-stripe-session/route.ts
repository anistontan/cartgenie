import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getStripe } from '@/lib/stripe';

export async function POST(req: NextRequest) {
  try {
    const { shopId, shopHandle, cart, hasFormData, stripeConfig } = await req.json();

    if (!shopId || !cart || !cart.items || cart.items.length === 0) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    // Validate Stripe config (should come from the Stripe section in the page builder)
    if (!stripeConfig || !stripeConfig.publishableKey || !stripeConfig.secretKey) {
      return NextResponse.json({ 
        error: 'Stripe not configured. Please add your Stripe API keys in the checkout page.' 
      }, { status: 400 });
    }

    // Initialize Stripe with the business owner's secret key
    const Stripe = require('stripe');
    const stripe = new Stripe(stripeConfig.secretKey);
    
    // Calculate total
    const cartTotal = cart.items.reduce((sum: number, item: any) => 
      sum + (item.priceCents * item.quantity), 0
    );

    // Create Stripe Checkout session
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const successUrl = `${baseUrl}/${shopHandle}/thank-you?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${baseUrl}/${shopHandle}/checkout`;

    console.log('[Stripe Session] Creating session for:', {
      shopId,
      shopHandle,
      cartTotal,
      hasFormData,
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: cart.items.map((item: any) => ({
        price_data: {
          currency: item.currency.toLowerCase(),
          product_data: {
            name: item.title,
            images: item.imageUrl ? [item.imageUrl] : [],
          },
          unit_amount: item.priceCents,
        },
        quantity: item.quantity,
      })),
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        shopId,
        shopHandle,
        hasFormData: hasFormData ? 'true' : 'false',
      },
      client_reference_id: shopId,
    });

    console.log('[Stripe Session] Created session:', session.id);

    return NextResponse.json({
      url: session.url,
      sessionId: session.id,
    });
  } catch (error: any) {
    console.error('[Stripe Session] Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
