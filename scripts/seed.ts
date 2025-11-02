// Use direct import path for script execution compatibility
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: 'demo@cartgenie.local' },
    create: { email: 'demo@cartgenie.local', name: 'Demo Seller' },
    update: {},
  });

  const shop = await prisma.shop.upsert({
    where: { handle: 'demo' },
    create: {
      ownerId: user.id,
      handle: 'demo',
      name: 'Demo Shop',
      currency: 'USD',
      locale: 'en-US',
      status: 'active',
    },
    update: {},
  });

  const productsData = Array.from({ length: 4 }).map((_, i) => ({
    shopId: shop.id,
    title: `Sample Product ${i + 1}`,
    description: 'A great product to demonstrate CartGenie.',
    priceCents: 1999 + i * 500,
    currency: 'USD',
    status: 'active' as const,
    slug: `sample-product-${i + 1}`,
  }));

  for (const p of productsData) {
    await prisma.product.upsert({
      where: { shopId_slug: { shopId: p.shopId, slug: p.slug } },
      create: p,
      update: p,
    });
  }

  // eslint-disable-next-line no-console
  console.log('Seed complete:', { shopHandle: shop.handle });
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});

