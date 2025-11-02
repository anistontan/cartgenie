import { supabase } from '@/lib/supabase';
import { notFound } from 'next/navigation';
import Link from 'next/link';

export default async function FormSubmissionsPage() {
  // In production, get shop from authenticated user
  const { data: shop } = await supabase.from('Shop').select('*').eq('handle', 'demo_shop_123').single();

  if (!shop) {
    return notFound();
  }

  // Fetch all form submissions
  const { data: submissions, error } = await supabase
    .from('FormSubmission')
    .select('*')
    .eq('shopId', shop.id)
    .order('createdAt', { ascending: false })
    .limit(100);

  if (error) {
    console.error('Error fetching submissions:', error);
    return <div className="p-6 text-red-600">Error loading form submissions</div>;
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Form Submissions</h1>
          <p className="text-gray-600">
            View all customer submissions from your checkout and contact forms
          </p>
        </div>
        <div className="flex gap-3">
          <a
            href={`/api/forms/export?shopId=${shop.id}`}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
            download
          >
            📥 Export CSV
          </a>
        </div>
      </div>

      {/* Submissions Table */}
      {submissions && submissions.length > 0 ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer Info
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Order Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Files
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {submissions.map((submission) => {
                const data = submission.dataJson || {};
                const formData = data.formData || {};
                const cartItems = data.cartItems || [];
                const fileUploads = data.fileUploads || [];
                const orderId = data.orderId;

                const totalCents =
                  cartItems.reduce((sum: number, item: any) => {
                    return sum + item.unitPriceCents * item.qty;
                  }, 0) || 0;

                return (
                  <tr key={submission.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(submission.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="space-y-1">
                        {formData.name && (
                          <p className="font-medium text-gray-900">{formData.name}</p>
                        )}
                        {formData.email && (
                          <p className="text-gray-600">{formData.email}</p>
                        )}
                        {formData.phone && (
                          <p className="text-gray-600">{formData.phone}</p>
                        )}
                        {!formData.name && !formData.email && !formData.phone && (
                          <p className="text-gray-400 italic">No customer info</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {orderId ? (
                        <div>
                          <p className="font-mono text-xs text-gray-600 mb-1">#{orderId.slice(0, 8)}</p>
                          {cartItems.length > 0 && (
                            <div className="text-xs text-gray-700">
                              {cartItems.map((item: any, idx: number) => (
                                <div key={idx}>
                                  {item.title} × {item.qty}
                                </div>
                              ))}
                              <p className="font-bold mt-1">${(totalCents / 100).toFixed(2)}</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-gray-400 italic">No order</p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {fileUploads.length > 0 ? (
                        <div className="space-y-1">
                          {fileUploads.map((file: any, idx: number) => (
                            <a
                              key={idx}
                              href={file.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline text-xs block"
                            >
                              📎 {file.name || `File ${idx + 1}`}
                            </a>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-400 italic">No files</p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <Link
                        href={`/dashboard/forms/${submission.id}`}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        View Details →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <div className="text-6xl mb-4">📝</div>
          <h2 className="text-xl font-semibold mb-2">No Submissions Yet</h2>
          <p className="text-gray-600 mb-4">
            Customer submissions from your checkout page will appear here.
          </p>
          <Link
            href="/dashboard/website"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Go to Website Builder
          </Link>
        </div>
      )}
    </div>
  );
}
