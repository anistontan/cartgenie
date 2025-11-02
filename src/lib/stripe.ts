import Stripe from 'stripe';
import { prisma } from '@/lib/db';

let stripeSingleton: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeSingleton) {
    if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY not set');
    stripeSingleton = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2024-06-20',
      typescript: true,
    });
  }
  return stripeSingleton;
}

export async function ensureStripeConnectForShop(shopId: string, ownerEmail?: string) {
  const existing = await prisma.integration.findFirst({ where: { shopId, type: 'stripe' } });
  if (existing) return existing;

  const stripe = getStripe();
  const account = await stripe.accounts.create({ type: 'express', email: ownerEmail });
  const integ = await prisma.integration.create({
    data: {
      shopId,
      type: 'stripe',
      externalAccountId: account.id,
      onboardingStatus: account.details_submitted ? 'complete' : 'pending',
    },
  });
  return integ;
}

export async function createStripeOnboardingLink(accountId: string, returnUrl: string, refreshUrl: string) {
  const stripe = getStripe();
  const link = await stripe.accountLinks.create({
    account: accountId,
    refresh_url: refreshUrl,
    return_url: returnUrl,
    type: 'account_onboarding',
  });
  return link.url;
}

type CheckoutLine = { 
  name: string; 
  amountUnitCents: number; 
  quantity: number;
  productId?: string;
  variantId?: string;
};

export async function createCheckoutSessionForShop(options: {
  shopId: string;
  connectedAccountId: string;
  customerEmail?: string;
  successUrl: string;
  cancelUrl: string;
  currency: string;
  lines: CheckoutLine[];
}) {
  const stripe = getStripe();
  
  // Prepare cart data for metadata
  const cartData = options.lines.map((l) => ({
    productId: l.productId || '',
    variantId: l.variantId,
    quantity: l.quantity,
    priceCents: l.amountUnitCents,
    title: l.name,
  }));
  
  // For MVP testing: Skip transfer_data entirely
  // In production, you'd check if the connected account is different
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    success_url: options.successUrl,
    cancel_url: options.cancelUrl,
    client_reference_id: options.shopId,
    customer_email: options.customerEmail,
    metadata: {
      shopId: options.shopId,
      cartData: JSON.stringify(cartData),
    },
    line_items: options.lines.map((l) => ({
      price_data: {
        currency: options.currency.toLowerCase(),
        product_data: { name: l.name },
        unit_amount: l.amountUnitCents,
      },
      quantity: l.quantity,
    })),
    // payment_intent_data removed for testing
  });
  return session.url!;
}

