'use client';

import { useState } from 'react';
import { SectionRenderer } from './SectionRenderer';

interface CheckoutFormProps {
  sections: any[];
  shopHandle: string;
  shopId: string;
  submitButtonText: string;
}

export function CheckoutForm({ sections, shopHandle, shopId, submitButtonText }: CheckoutFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Check if Stripe section exists
  const hasStripeSection = sections.some((s: any) => s.type === 'stripe' && s.enabled);
  const hasFormSections = sections.some((s: any) => 
    (s.type === 'form' || s.type === 'fileupload') && s.enabled
  );
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Collect all form data
      const formData = new FormData(e.currentTarget);
      const data: any = {};
      
      formData.forEach((value, key) => {
        data[key] = value;
      });

      // Get cart from localStorage
      const cartData = localStorage.getItem('cartgenie_cart');
      const cart = cartData ? JSON.parse(cartData) : null;

      if (!cart || !cart.items || cart.items.length === 0) {
        alert('Your cart is empty. Please add items before checking out.');
        setIsSubmitting(false);
        return;
      }

      // Get Stripe config from sections (business owner's API keys)
      const stripeSection = sections.find((s: any) => s.type === 'stripe' && s.enabled);
      const stripeConfig = stripeSection?.config;
      
      // CASE 1: Stripe only (no forms) - Redirect to Stripe immediately
      if (hasStripeSection && !hasFormSections) {
        console.log('[CheckoutForm] Stripe only - redirecting to Stripe Checkout');
        
        // Create Stripe Checkout session
        const response = await fetch('/api/checkout/create-stripe-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            shopId,
            shopHandle,
            cart,
            stripeConfig, // Pass the business owner's Stripe API keys
          }),
        });

        const result = await response.json();
        
        if (result.url) {
          window.location.href = result.url; // Redirect to Stripe
        } else {
          alert('Error: ' + (result.error || 'Failed to create checkout session'));
          setIsSubmitting(false);
        }
        return;
      }

      // CASE 2: Forms + Stripe - Save form data to localStorage, then redirect to Stripe
      if (hasStripeSection && hasFormSections) {
        console.log('[CheckoutForm] Forms + Stripe - saving form data, then redirecting to Stripe');
        
        // Temporarily store form data in localStorage
        localStorage.setItem('cartgenie_checkout_form', JSON.stringify(data));
        
        // Create Stripe Checkout session
        const response = await fetch('/api/checkout/create-stripe-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            shopId,
            shopHandle,
            cart,
            stripeConfig, // Pass the business owner's Stripe API keys
            hasFormData: true, // Flag to indicate form data exists
          }),
        });

        const result = await response.json();
        
        if (result.url) {
          window.location.href = result.url; // Redirect to Stripe
        } else {
          alert('Error: ' + (result.error || 'Failed to create checkout session'));
          setIsSubmitting(false);
        }
        return;
      }

      // CASE 3: Manual payment (no Stripe) - Save order directly
      console.log('[CheckoutForm] Manual payment - creating order');
      
      const response = await fetch('/api/checkout/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId,
          shopHandle,
          formData: data,
          cart,
        }),
      });

      const result = await response.json();
      console.log('[CheckoutForm] Server response:', result);

      if (result.success) {
        // Clear cart
        localStorage.removeItem('cartgenie_cart');
        window.dispatchEvent(new Event('cartUpdated')); // Update cart icon
        
        // Redirect to thank you page
        window.location.href = `/${shopHandle}/thank-you?orderId=${result.orderId}`;
      } else {
        alert('Error: ' + (result.error || 'Failed to submit order'));
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to submit order. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <SectionRenderer 
        sections={sections} 
        shopHandle={shopHandle}
        products={[]}
      />

      {/* Master Submit Button */}
      <section className="py-8 px-6 bg-gray-50 border-t-2">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-6">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-green-600 text-white py-4 px-6 rounded-lg font-bold text-xl hover:bg-green-700 transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Processing...' : submitButtonText}
            </button>
            <p className="text-xs text-gray-500 mt-3 text-center">
              💳 This button will collect all form data and file uploads, then process your order.
            </p>
          </div>
        </div>
      </section>
    </form>
  );
}

