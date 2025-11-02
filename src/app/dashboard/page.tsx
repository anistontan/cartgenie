import { supabase } from '@/lib/supabase';

export default async function DashboardPage() {
  // MVP: show last 7d orders and GMV (across user's shops not yet scoped by auth)
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { data: orders } = await supabase
    .from('Order')
    .select('*')
    .gte('createdAt', since);
  const gmv = orders?.reduce((sum: number, o: any) => sum + o.totalCents, 0) || 0;
  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Dashboard Overview</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border rounded-lg p-6 shadow-sm">
            <div className="text-sm text-gray-600 mb-1">Orders (7d)</div>
            <div className="text-3xl font-bold">{orders?.length || 0}</div>
          </div>
          <div className="bg-white border rounded-lg p-6 shadow-sm">
            <div className="text-sm text-gray-600 mb-1">GMV (7d)</div>
            <div className="text-3xl font-bold">${(gmv / 100).toFixed(2)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

