import { ReactNode } from 'react';

interface ShopThemeWrapperProps {
  children: ReactNode;
  theme: any;
}

export function ShopThemeWrapper({ children, theme }: ShopThemeWrapperProps) {
  const styles = {
    '--color-primary': theme.primaryColor || '#111827',
    '--color-bg': theme.backgroundColor || '#ffffff',
    '--font-sans': theme.fontFamily || 'Inter, sans-serif',
    '--radius': theme.borderRadius ? `${parseFloat(theme.borderRadius)}rem` : '0.5rem',
  } as React.CSSProperties;

  return (
    <div style={styles} className="min-h-screen" style={{backgroundColor: 'var(--color-bg)', fontFamily: 'var(--font-sans)'}}>
      {children}
    </div>
  );
}

