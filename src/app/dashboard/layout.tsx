import { ReactNode } from 'react';
import { DashboardNav } from '@/components/DashboardNav';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Top Navigation */}
      <DashboardNav />

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        {children}
      </main>
    </div>
  );
}

