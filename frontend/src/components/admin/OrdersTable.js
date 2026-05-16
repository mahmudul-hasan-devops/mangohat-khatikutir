import React from 'react';
import StatusBadge from './StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';

const OrdersTable = ({ orders, onRowClick }) => {
  if (!orders.length) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-500 text-lg">কোনো অর্ডার পাওয়া যায়নি</p>
      </div>
    );
  }

  return (
    <div className="card overflow-x-auto p-0">
      <table className="w-full text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-4 py-3 text-left">অর্ডার ID</th>
            <th className="px-4 py-3 text-left">কাস্টমার</th>
            <th className="px-4 py-3 text-left">ফোন</th>
            <th className="px-4 py-3 text-center">ওজন</th>
            <th className="px-4 py-3 text-right">মোট</th>
            <th className="px-4 py-3 text-center">স্ট্যাটাস</th>
            <th className="px-4 py-3 text-center">পেমেন্ট</th>
            <th className="px-4 py-3 text-left">তারিখ</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr
              key={o.id}
              onClick={() => onRowClick(o)}
              className="border-t hover:bg-mango-50 cursor-pointer transition-colors"
            >
              <td className="px-4 py-3 font-mono text-xs">{o.order_number}</td>
              <td className="px-4 py-3 font-semibold">{o.customer_name}</td>
              <td className="px-4 py-3">{o.customer_phone}</td>
              <td className="px-4 py-3 text-center">{o.weight_kg} kg</td>
              <td className="px-4 py-3 text-right font-bold">{formatCurrency(o.grand_total)}</td>
              <td className="px-4 py-3 text-center">
                <StatusBadge status={o.status} />
              </td>
              <td className="px-4 py-3 text-center">
                {o.payment_verified ? (
                  <span className="text-green-600 font-semibold">✓ যাচাইকৃত</span>
                ) : (
                  <span className="text-gray-400">✗ অযাচাইকৃত</span>
                )}
              </td>
              <td className="px-4 py-3 text-xs text-gray-600">{formatDate(o.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default OrdersTable;
