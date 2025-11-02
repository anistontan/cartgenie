'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function DashboardNav() {
  const pathname = usePathname();

    const links = [
      { href: '/dashboard', label: '📊 Overview', exact: true },
      { href: '/dashboard/website', label: '🎨 Website Builder' },
      { href: '/dashboard/orders', label: '📦 Orders' },
      { href: '/dashboard/forms', label: '📝 Form Submissions' },
    ];

  return (
    <nav className="bg-white border-b px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <Link href="/dashboard" className="text-xl font-bold">
          CartGenie
        </Link>
        <div className="flex gap-1">
          {links.map((link) => {
            const isActive = link.exact 
              ? pathname === link.href 
              : pathname?.startsWith(link.href);
            
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-lg transition ${
                  isActive
                    ? 'bg-blue-100 text-blue-700 font-medium'
                    : 'hover:bg-gray-100'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

