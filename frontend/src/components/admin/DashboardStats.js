import React from 'react';
import { formatCurrency } from '../../utils/formatters';

const StatCard = ({ icon, label, value, color }) => (
  <div className={`card border-l-4 ${color}`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 mb-1">{label}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
      <div className="text-4xl">{icon}</div>
    </div>
  </div>
);

const DashboardStats = ({ stats }) => {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard
        icon="📦"
        label="মোট অর্ডার"
        value={stats.total_orders}
        color="border-blue-500"
      />
      <StatCard
        icon="⏳"
        label="অপেক্ষমান"
        value={stats.pending_orders}
        color="border-yellow-500"
      />
      <StatCard
        icon="📅"
        label="আজকের অর্ডার"
        value={stats.today_orders}
        color="border-purple-500"
      />
      <StatCard
        icon="💰"
        label="মোট আয়"
        value={formatCurrency(stats.total_revenue)}
        color="border-green-500"
      />
    </div>
  );
};

export default DashboardStats;
