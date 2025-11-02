export type SectionType = 'header' | 'hero' | 'products' | 'about' | 'testimonials' | 'gallery' | 'cta' | 'thankyou' | 'form' | 'stripe' | 'fileupload' | 'image';

export interface BaseSection {
  id: string;
  type: SectionType;
  order: number;
  enabled: boolean;
}

export interface HeaderSection extends BaseSection {
  type: 'header';
  config: {
    shopName: string;
    logoUrl?: string;
    backgroundColor: string;
    textColor: string;
    showCart: boolean;
    navigation: Array<{
      id: string;
      label: string;
      url?: string; // URL is optional to maintain backward compatibility
    }>;
  };
}

export interface HeroSection extends BaseSection {
  type: 'hero';
  config: {
    title: string;
    subtitle: string;
    buttonText: string;
    buttonLink: string;
    backgroundImage?: string;
    backgroundColor?: string;
    textColor?: string;
  };
}

export interface ProductsSection extends BaseSection {
  type: 'products';
  config: {
    title: string;
    productIds: string[];
    backgroundColor?: string;
    textColor?: string;
  };
}

export interface AboutSection extends BaseSection {
  type: 'about';
  config: {
    title: string;
    content: string;
    imageUrl?: string;
    imagePosition: 'left' | 'right';
    backgroundColor?: string;
    textColor?: string;
  };
}

export interface TestimonialsSection extends BaseSection {
  type: 'testimonials';
  config: {
    title: string;
    testimonials: Array<{
      id: string;
      name: string;
      content: string;
      rating?: number;
    }>;
    backgroundColor?: string;
    textColor?: string;
  };
}

export interface GallerySection extends BaseSection {
  type: 'gallery';
  config: {
    title: string;
    images: Array<{
      id: string;
      url: string;
      alt: string;
    }>;
    backgroundColor?: string;
    textColor?: string;
  };
}

export interface CTASection extends BaseSection {
  type: 'cta';
  config: {
    title: string;
    description: string;
    buttonText: string;
    buttonLink: string;
    email?: string;
    phone?: string;
    backgroundColor?: string;
    textColor?: string;
  };
}

export interface ThankYouSection extends BaseSection {
  type: 'thankyou';
  config: {
    title: string;
    message: string;
    showOrderDetails: boolean;
    ctaText?: string;
    ctaLink?: string;
  };
}

export interface FormSection extends BaseSection {
  type: 'form';
  config: {
    title: string;
    description: string;
    fields: Array<{
      id: string;
      label: string;
      type: 'text' | 'email' | 'tel' | 'textarea';
      required: boolean;
      placeholder?: string;
    }>;
    submitButtonText: string;
    successMessage: string;
    backgroundColor?: string;
    textColor?: string;
  };
}

export interface StripeSection extends BaseSection {
  type: 'stripe';
  config: {
    title: string;
    description: string;
    publishableKey: string;
    secretKey: string;
    webhookSecret: string;
    testMode: boolean;
  };
}

export interface FileUploadSection extends BaseSection {
  type: 'fileupload';
  config: {
    title: string;
    description: string;
    acceptedFileTypes: string[];
    maxFileSize: number;
    submitButtonText: string;
    successMessage: string;
  };
}

export interface ImageSection extends BaseSection {
  type: 'image';
  config: {
    imageUrl?: string;
    altText: string;
    caption?: string;
    size: 'small' | 'medium' | 'large' | 'full';
  };
}

export type Section =
  | HeaderSection
  | HeroSection
  | ProductsSection
  | AboutSection
  | TestimonialsSection
  | GallerySection
  | CTASection
  | ThankYouSection
  | FormSection
  | StripeSection
  | FileUploadSection
  | ImageSection;

export interface ShopLayout {
  publishedAt?: string;
  sections: Section[];
}

export const DEFAULT_SECTIONS: Record<SectionType, Omit<Section, 'id' | 'order'>> = {
  header: {
    type: 'header',
    enabled: true,
    config: {
      shopName: 'My Shop',
      backgroundColor: '#ffffff',
      textColor: '#000000',
      showCart: true,
      navigation: [
        { id: '1', label: 'Home', link: '#' },
        { id: '2', label: 'Products', link: '#products' },
        { id: '3', label: 'About', link: '#about' },
      ],
    },
  },
  hero: {
    type: 'hero',
    enabled: true,
    config: {
      title: 'Welcome to Our Shop',
      subtitle: 'Discover amazing products',
      buttonText: 'Shop Now',
      buttonLink: '#products',
      backgroundColor: '#f9fafb',
      textColor: '#000000',
    },
  },
  products: {
    type: 'products',
    enabled: true,
    config: {
      title: 'Featured Products',
      productIds: [],
      backgroundColor: '#ffffff',
      textColor: '#000000',
    },
  },
  about: {
    type: 'about',
    enabled: true,
    config: {
      title: 'About Us',
      content: 'Tell your story here...',
      imagePosition: 'right',
      backgroundColor: '#f9fafb',
      textColor: '#000000',
    },
  },
  testimonials: {
    type: 'testimonials',
    enabled: true,
    config: {
      title: 'What Our Customers Say',
      testimonials: [],
      backgroundColor: '#f9fafb',
      textColor: '#000000',
    },
  },
  gallery: {
    type: 'gallery',
    enabled: true,
    config: {
      title: 'Gallery',
      images: [],
      backgroundColor: '#ffffff',
      textColor: '#000000',
    },
  },
  cta: {
    type: 'cta',
    enabled: true,
    config: {
      title: 'Get In Touch',
      description: 'Have questions? We\'d love to hear from you.',
      buttonText: 'Contact Us',
      buttonLink: '#contact',
      backgroundColor: '#ffffff',
      textColor: '#000000',
    },
  },
  thankyou: {
    type: 'thankyou',
    enabled: true,
    config: {
      title: 'Thank You for Your Order!',
      message: 'We appreciate your purchase. You will receive a confirmation email shortly.',
      showOrderDetails: true,
      ctaText: 'Continue Shopping',
      ctaLink: '/',
    },
  },
  form: {
    type: 'form',
    enabled: true,
    config: {
      title: 'Contact Us',
      description: 'Fill out the form below and we\'ll get back to you soon.',
      fields: [
        { id: 'name', label: 'Name', type: 'text', required: true, placeholder: 'Your name' },
        { id: 'email', label: 'Email', type: 'email', required: true, placeholder: 'your@email.com' },
        { id: 'phone', label: 'Phone', type: 'tel', required: false, placeholder: '+1 (555) 000-0000' },
        { id: 'message', label: 'Message', type: 'textarea', required: true, placeholder: 'Your message...' },
      ],
      submitButtonText: 'Send Message',
      successMessage: 'Thank you! We\'ll get back to you soon.',
      backgroundColor: '#ffffff',
      textColor: '#000000',
    },
  },
  stripe: {
    type: 'stripe',
    enabled: true,
    config: {
      title: 'Stripe Payment Integration',
      description: 'Configure your Stripe account to accept payments',
      publishableKey: '',
      secretKey: '',
      webhookSecret: '',
      testMode: true,
    },
  },
  fileupload: {
    type: 'fileupload',
    enabled: true,
    config: {
      title: 'Upload Payment Proof',
      description: 'Please upload your payment receipt or screenshot after making payment',
      acceptedFileTypes: ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'],
      maxFileSize: 5, // MB
      submitButtonText: 'Upload Receipt',
      successMessage: 'Thank you! We\'ve received your payment proof and will verify it shortly.',
    },
  },
  image: {
    type: 'image',
    enabled: true,
    config: {
      imageUrl: undefined,
      altText: 'Image',
      caption: '',
      size: 'medium',
    },
  },
};

export const SECTION_LABELS: Record<SectionType, { label: string; icon: string }> = {
  header: { label: 'Header', icon: '🏷️' },
  hero: { label: 'Hero Banner', icon: '🎯' },
  products: { label: 'Products', icon: '🛍️' },
  about: { label: 'About', icon: '📖' },
  testimonials: { label: 'Testimonials', icon: '⭐' },
  gallery: { label: 'Gallery', icon: '🖼️' },
  cta: { label: 'Contact/CTA', icon: '📞' },
  thankyou: { label: 'Thank You', icon: '✅' },
  form: { label: 'Contact Form', icon: '📝' },
  stripe: { label: 'Stripe Integration', icon: '💳' },
  fileupload: { label: 'File Upload', icon: '📤' },
  image: { label: 'Image', icon: '🖼️' },
};

