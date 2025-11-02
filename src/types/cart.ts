export interface CartItem {
  productId: string;
  variantId?: string;
  title: string;
  priceCents: number;
  currency: string;
  quantity: number;
  slug: string;
  imageUrl?: string;
}

export interface Cart {
  shopId: string;
  shopHandle: string;
  items: CartItem[];
}

