import { NextRequest } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { prisma } from '@/lib/db';
import { log } from '@/lib/logger';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const stripe = getStripe();
  const sig = req.headers.get('stripe-signature');
  if (!sig) {
    return new Response('Missing signature', { status: 400 });
  }
  const whSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!whSecret) {
    return new Response('Webhook secret not configured', { status: 500 });
  }
  const raw = await req.text();
  let event: any;
  try {
    event = stripe.webhooks.constructEvent(raw, sig, whSecret);
  } catch (err) {
    log.error('Stripe webhook signature verification failed', err);
    return new Response('Invalid signature', { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as {
          id: string;
          client_reference_id: string | null;
          payment_intent: string;
          customer_details?: { email?: string; name?: string };
          amount_total?: number;
          currency?: string;
          metadata?: { shopId?: string; cartData?: string };
        };

        // Try to get shopId from metadata or client_reference_id
        const shopId = session.metadata?.shopId || session.client_reference_id;
        if (!shopId) {
          log.warn('No shopId found in checkout session');
          break;
        }

        // Parse cart data from metadata if available
        let cartItems: Array<{ productId: string; variantId?: string; quantity: number; priceCents: number; title: string }> = [];
        if (session.metadata?.cartData) {
          try {
            cartItems = JSON.parse(session.metadata.cartData);
          } catch (e) {
            log.error('Failed to parse cart data from session metadata', e);
          }
        }

        const totalCents = session.amount_total ?? 0;
        const currency = (session.currency ?? 'usd').toUpperCase();
        
        // Create order with items
        const order = await prisma.order.create({
          data: {
            shopId,
            status: 'paid',
            subtotalCents: totalCents,
            shippingCents: 0,
            taxCents: 0,
            totalCents: totalCents,
            currency,
            customerEmail: session.customer_details?.email ?? 'unknown@example.com',
            customerName: session.customer_details?.name ?? null,
            addressJson: {},
            stripePaymentIntentId: session.payment_intent,
            items: {
              create: cartItems.map((item) => ({
                productId: item.productId,
                variantId: item.variantId,
                qty: item.quantity,
                unitPriceCents: item.priceCents,
                totalCents: item.priceCents * item.quantity,
                snapshotJson: { title: item.title },
              })),
            },
          },
        });
        
        log.info('Order recorded from checkout.session.completed', { 
          orderId: order.id, 
          itemCount: cartItems.length 
        });
        break;
      }
      case 'payment_intent.succeeded':
      case 'charge.refunded':
      default:
        break;
    }
  } catch (err) {
    log.error('Error handling Stripe webhook', err);
    return new Response('Webhook handler error', { status: 500 });
  }

  return new Response('ok');
}

