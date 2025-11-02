import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { shopId, stripeEnabled, publishableKey, secretKey, webhookSecret } = body;

    if (!shopId) {
      return NextResponse.json({ error: 'shopId required' }, { status: 400 });
    }

    if (stripeEnabled) {
      // Check if integration already exists
      const { data: existing } = await supabase
        .from('Integration')
        .select('*')
        .eq('shopId', shopId)
        .eq('provider', 'stripe')
        .single();

      const config: any = {
        publishableKey,
        webhookSecret,
      };

      // Only include secret key if provided (for security)
      if (secretKey) {
        config.secretKey = secretKey;
      }

      if (existing) {
        // Update existing
        const { error } = await supabase
          .from('Integration')
          .update({
            accountId: publishableKey.substring(0, 20), // Use part of pub key as identifier
            config,
            status: 'active',
          })
          .eq('id', existing.id);

        if (error) {
          console.error('Update integration error:', error);
          return NextResponse.json({ error: error.message }, { status: 500 });
        }
      } else {
        // Create new
        const { error } = await supabase
          .from('Integration')
          .insert({
            id: `int_${Date.now()}`,
            shopId,
            provider: 'stripe',
            accountId: publishableKey.substring(0, 20),
            config,
            status: 'active',
          });

        if (error) {
          console.error('Create integration error:', error);
          return NextResponse.json({ error: error.message }, { status: 500 });
        }
      }
    } else {
      // Disable Stripe - delete integration
      const { error } = await supabase
        .from('Integration')
        .delete()
        .eq('shopId', shopId)
        .eq('provider', 'stripe');

      if (error) {
        console.error('Delete integration error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Checkout settings error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


