import { CartIcon } from './CartIcon';

interface ShopHeaderProps {
  shopName: string;
  shopHandle: string;
  shopId: string;
  logoUrl?: string;
  theme?: any;
}

export function ShopHeader({ shopName, shopHandle, shopId, logoUrl, theme }: ShopHeaderProps) {
  const primaryColor = theme?.primaryColor || '#111827';

  return (
    <header className="border-b sticky top-0 z-10" style={{ backgroundColor: 'var(--color-bg, #ffffff)' }}>
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <a href={`/${shopHandle}`} className="flex items-center gap-3 hover:opacity-80">
          {logoUrl ? (
            <img src={logoUrl} alt={shopName} className="h-10 object-contain" />
          ) : (
            <span className="text-2xl font-bold" style={{ color: primaryColor }}>
              {shopName}
            </span>
          )}
        </a>

        <CartIcon shopHandle={shopHandle} shopId={shopId} primaryColor={primaryColor} />
      </div>
    </header>
  );
}

