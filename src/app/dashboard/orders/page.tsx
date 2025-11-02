import { supabase } from '@/lib/supabase';

export default async function OrdersPage() {
  const { data: orders } = await supabase
    .from('Order')
    .select('*')
    .order('createdAt', { ascending: false })
    .limit(50);
  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Orders</h1>
          <a
            href="/api/orders/export"
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            Export CSV
          </a>
        </div>
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="text-left border-b">
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">When</th>
              </tr>
            </thead>
            <tbody>
              {orders?.map((o: any) => (
                <tr key={o.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{o.id.slice(0, 8)}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                      {o.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">${(o.totalCents / 100).toFixed(2)} {o.currency}</td>
                  <td className="py-3 px-4">{o.customerEmail}</td>
                  <td className="py-3 px-4">{new Date(o.createdAt).toLocaleString()}</td>
                </tr>
              ))}
              {(!orders || orders.length === 0) && (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-gray-500">
                    No orders yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

