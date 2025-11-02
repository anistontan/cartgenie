import Link from 'next/link';
import type { Section } from '@/types/sections';

interface SectionRendererProps {
  sections: Section[];
  shopHandle: string;
  products?: any[];
}

export function SectionRenderer({ sections, shopHandle, products = [] }: SectionRendererProps) {
  const enabledSections = sections.filter((s) => s.enabled).sort((a, b) => a.order - b.order);

  return (
    <div className="w-full">
      {enabledSections.map((section) => (
        <SectionComponent key={section.id} section={section} shopHandle={shopHandle} products={products} />
      ))}
    </div>
  );
}

function SectionComponent({ section, shopHandle, products }: { section: Section; shopHandle: string; products: any[] }) {
  switch (section.type) {
    case 'header':
      return <HeaderSection section={section} shopHandle={shopHandle} />;
    case 'hero':
      return <HeroSection section={section} />;
    case 'products':
      return <ProductsSection section={section} shopHandle={shopHandle} products={products} />;
    case 'about':
      return <AboutSection section={section} />;
    case 'testimonials':
      return <TestimonialsSection section={section} />;
    case 'gallery':
      return <GallerySection section={section} />;
    case 'cta':
      return <CTASection section={section} />;
    case 'thankyou':
      return <ThankYouSection section={section} />;
    case 'form':
      return <FormSection section={section} />;
    case 'fileupload':
      return <FileUploadSection section={section} />;
    case 'image':
      return <ImageSection section={section} />;
    default:
      console.warn('[SectionRenderer] Unknown section type:', section.type);
      return null;
  }
}

function HeroSection({ section }: { section: Extract<Section, { type: 'hero' }> }) {
  const { title, subtitle, buttonText, buttonLink, backgroundImage } = section.config;

  return (
    <section
      className="relative py-20 px-6 text-center"
      style={{
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {backgroundImage && <div className="absolute inset-0 bg-black opacity-40"></div>}
      <div className="relative z-10 max-w-4xl mx-auto">
        <h1
          className="text-5xl font-bold mb-4"
          style={{ color: backgroundImage ? '#ffffff' : 'inherit' }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            className="text-xl mb-8"
            style={{ color: backgroundImage ? '#ffffff' : 'inherit' }}
          >
            {subtitle}
          </p>
        )}
        {buttonText && buttonLink && (
          <a
            href={buttonLink}
            className="inline-block px-8 py-3 rounded-lg font-semibold text-white transition"
            style={{ backgroundColor: 'var(--color-primary, #111827)' }}
          >
            {buttonText}
          </a>
        )}
      </div>
    </section>
  );
}

function ProductsSection({
  section,
  shopHandle,
  products,
}: {
  section: Extract<Section, { type: 'products' }>;
  shopHandle: string;
  products: any[];
}) {
  const { title } = section.config;

  return (
    <section className="py-16 px-6" id="products">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold mb-8 text-center">{title}</h2>
        
        {products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {products.map((product: any) => (
              <Link
                key={product.id}
                href={`/${shopHandle}/p/${product.slug}`}
                className="border rounded-lg overflow-hidden hover:shadow-lg transition group"
              >
                {product.imageUrl && (
                  <div className="h-48 bg-gray-100">
                    <img 
                      src={product.imageUrl} 
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                    />
                  </div>
                )}
                <div className="p-4">
                  <h3 className="text-lg font-semibold mb-2">{product.title}</h3>
                  {product.description && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                  )}
                  <div className="text-xl font-bold">
                    ${(product.priceCents / 100).toFixed(2)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-600">No products yet</p>
        )}
      </div>
    </section>
  );
}

function AboutSection({ section }: { section: Extract<Section, { type: 'about' }> }) {
  const { title, content, imageUrl, imagePosition } = section.config;

  return (
    <section className="py-16 px-6 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div
          className={`grid grid-cols-1 md:grid-cols-2 gap-12 items-center ${
            imagePosition === 'left' ? 'md:flex-row-reverse' : ''
          }`}
        >
          <div>
            <h2 className="text-3xl font-bold mb-4">{title}</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{content}</p>
          </div>
          {imageUrl && (
            <div>
              <img src={imageUrl} alt={title} className="w-full rounded-lg shadow-lg" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function TestimonialsSection({
  section,
}: {
  section: Extract<Section, { type: 'testimonials' }>;
}) {
  const { title, testimonials } = section.config;

  return (
    <section className="py-16 px-6">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold mb-12 text-center">{title}</h2>
        {testimonials.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="bg-white border rounded-lg p-6 shadow-sm">
                <p className="text-gray-700 mb-4">"{testimonial.content}"</p>
                <p className="font-semibold">{testimonial.name}</p>
                {testimonial.rating && (
                  <div className="text-yellow-500 mt-2">
                    {'⭐'.repeat(testimonial.rating)}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-600">No testimonials yet</p>
        )}
      </div>
    </section>
  );
}

function GallerySection({ section }: { section: Extract<Section, { type: 'gallery' }> }) {
  const { title, images } = section.config;

  return (
    <section className="py-16 px-6 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold mb-12 text-center">{title}</h2>
        {images.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {images.map((image) => (
              <div key={image.id} className="aspect-square overflow-hidden rounded-lg">
                <img
                  src={image.url}
                  alt={image.alt}
                  className="w-full h-full object-cover hover:scale-110 transition duration-300"
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-600">No images yet</p>
        )}
      </div>
    </section>
  );
}

function CTASection({ section }: { section: Extract<Section, { type: 'cta' }> }) {
  const { title, description, buttonText, buttonLink, email, phone } = section.config;

  return (
    <section className="py-16 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl font-bold mb-4">{title}</h2>
        {description && <p className="text-lg text-gray-700 mb-8">{description}</p>}

        {(email || phone) && (
          <div className="flex justify-center gap-6 mb-8 text-gray-600">
            {email && (
              <a href={`mailto:${email}`} className="hover:text-blue-600">
                📧 {email}
              </a>
            )}
            {phone && (
              <a href={`tel:${phone}`} className="hover:text-blue-600">
                📞 {phone}
              </a>
            )}
          </div>
        )}

        {buttonText && buttonLink && (
          <a
            href={buttonLink}
            className="inline-block px-8 py-3 rounded-lg font-semibold text-white transition"
            style={{ backgroundColor: 'var(--color-primary, #111827)' }}
          >
            {buttonText}
          </a>
        )}
      </div>
    </section>
  );
}

function HeaderSection({
  section,
  shopHandle,
}: {
  section: Extract<Section, { type: 'header' }>;
  shopHandle: string;
}) {
  const { shopName, logoUrl, backgroundColor, textColor, showCart, navigation } = section.config;

  return (
    <header
      className="sticky top-0 z-50 border-b shadow-sm"
      style={{ backgroundColor, color: textColor }}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo & Shop Name */}
        <Link href={`/${shopHandle}`} className="flex items-center gap-3">
          {logoUrl && (
            <img src={logoUrl} alt={shopName} className="h-10 w-10 object-contain" />
          )}
          <span className="text-xl font-bold">{shopName}</span>
        </Link>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          {navigation.map((nav) => (
            <a
              key={nav.id}
              href={nav.url || '#'}
              className="hover:opacity-75 transition"
              style={{ color: textColor }}
            >
              {nav.label}
            </a>
          ))}
        </nav>

        {/* Cart Icon */}
        {showCart && (
          <Link href={`/${shopHandle}/cart`} className="relative hover:opacity-75 transition">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
          </Link>
        )}
      </div>
    </header>
  );
}

function ThankYouSection({ section }: { section: Extract<Section, { type: 'thankyou' }> }) {
  const { title, message, showOrderDetails, ctaText, ctaLink } = section.config;

  return (
    <section className="py-16 px-6">
      <div className="max-w-2xl mx-auto text-center">
        <div className="mb-6 text-green-600">
          <svg
            className="w-20 h-20 mx-auto"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="text-4xl font-bold mb-4">{title}</h1>
        <p className="text-lg text-gray-700 mb-8 whitespace-pre-wrap">{message}</p>

        {showOrderDetails && (
          <div className="bg-gray-50 border rounded-lg p-6 mb-8 text-left">
            <p className="text-sm text-gray-600">Order details will appear here after checkout.</p>
          </div>
        )}

        {ctaText && ctaLink && (
          <a
            href={ctaLink}
            className="inline-block px-8 py-3 rounded-lg font-semibold text-white transition"
            style={{ backgroundColor: 'var(--color-primary, #111827)' }}
          >
            {ctaText}
          </a>
        )}
      </div>
    </section>
  );
}

function FormSection({ section }: { section: Extract<Section, { type: 'form' }> }) {
  const { title, description, fields } = section.config;

  return (
    <section className="py-16 px-6">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold mb-4 text-center">{title}</h2>
        {description && <p className="text-gray-600 mb-8 text-center">{description}</p>}

        <div className="space-y-4">
          {fields.map((field: any) => (
            <div key={field.id}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {field.label}
                {field.required && <span className="text-red-600 ml-1">*</span>}
              </label>
              {field.type === 'textarea' ? (
                <textarea
                  name={field.id}
                  placeholder={field.placeholder}
                  required={field.required}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={4}
                />
              ) : (
                <input
                  name={field.id}
                  type={field.type}
                  placeholder={field.placeholder}
                  required={field.required}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FileUploadSection({ section }: { section: Extract<Section, { type: 'fileupload' }> }) {
  const { title, description, acceptedFileTypes, maxFileSize } = section.config;

  return (
    <section className="py-16 px-6 bg-gray-50">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg border shadow-sm p-6">
          <h2 className="text-2xl font-bold mb-4">{title}</h2>
          {description && <p className="text-gray-600 mb-6">{description}</p>}

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <input
              name={section.id}
              type="file"
              accept={acceptedFileTypes?.join(',')}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-lg file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100"
            />
            <p className="mt-2 text-xs text-gray-500">
              Max size: {maxFileSize || 10}MB
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function ImageSection({ section }: { section: Extract<Section, { type: 'image' }> }) {
  const { imageUrl, alt, caption } = section.config;

  if (!imageUrl) return null;

  return (
    <section className="py-12 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <img
          src={imageUrl}
          alt={alt || 'Image'}
          className="w-full h-auto rounded-lg shadow-lg mx-auto"
        />
        {caption && (
          <p className="mt-4 text-gray-600 text-sm">{caption}</p>
        )}
      </div>
    </section>
  );
}

