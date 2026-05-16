import React, { useState } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import ProtectedRoute from '../components/admin/ProtectedRoute';
import DashboardStats from '../components/admin/DashboardStats';
import OrdersTable from '../components/admin/OrdersTable';
import OrderDetailModal from '../components/admin/OrderDetailModal';
import SearchBar from '../components/admin/SearchBar';
import FilterButtons from '../components/admin/FilterButtons';
import Pagination from '../components/admin/Pagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatusBadge from '../components/admin/StatusBadge';
import useAuth from '../hooks/useAuth';
import useDebounce from '../hooks/useDebounce';
import useOrders from '../hooks/useOrders';
import useDashboard from '../hooks/useDashboard';
import { formatCurrency, formatDate } from '../utils/formatters';

const AdminLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { path: '/admin', label: '📊 ড্যাশবোর্ড', exact: true },
    { path: '/admin/orders', label: '📦 অর্ডার' },
  ];

  return (
    <div className="min-h-screen bg-mango-50 flex flex-col">
      <header className="bg-mango-600 text-white shadow-md">
        <div className="max-w-container mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link to="/admin" className="flex items-center gap-2">
            <span className="text-2xl">🥭</span>
            <span className="text-xl font-bold">Mango Hat Admin</span>
          </Link>
          <nav className="flex flex-wrap gap-2">
            {navItems.map((n) => {
              const isActive = n.exact ? location.pathname === n.path : location.pathname.startsWith(n.path);
              return (
                <Link
                  key={n.path}
                  to={n.path}
                  className={`px-3 py-1.5 rounded text-sm transition-colors ${
                    isActive ? 'bg-white text-mango-700' : 'hover:bg-mango-700'
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-3 text-sm">
            <span>👤 {user?.username}</span>
            <button
              onClick={logout}
              className="bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded transition-colors"
            >
              লগআউট
            </button>
          </div>
        </div>
      </header>
      <main className="flex-grow max-w-container w-full mx-auto px-4 py-6">{children}</main>
    </div>
  );
};

const DashboardHome = () => {
  const { stats, loading } = useDashboard();

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-4">ড্যাশবোর্ড</h1>
      <DashboardStats stats={stats} />
      <div className="card mt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">সাম্প্রতিক অর্ডার</h2>
          <Link to="/admin/orders" className="text-mango-600 hover:underline text-sm">
            সব দেখুন →
          </Link>
        </div>
        {stats?.recent_orders?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-3 py-2 text-left">অর্ডার ID</th>
                  <th className="px-3 py-2 text-left">কাস্টমার</th>
                  <th className="px-3 py-2 text-right">মোট</th>
                  <th className="px-3 py-2 text-center">স্ট্যাটাস</th>
                  <th className="px-3 py-2 text-left">তারিখ</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_orders.map((o) => (
                  <tr key={o.id} className="border-t">
                    <td className="px-3 py-2 font-mono text-xs">{o.order_number}</td>
                    <td className="px-3 py-2">{o.customer_name}</td>
                    <td className="px-3 py-2 text-right font-semibold">
                      {formatCurrency(o.grand_total)}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-3 py-2 text-xs text-gray-600">{formatDate(o.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-6">কোনো অর্ডার নেই</p>
        )}
      </div>
    </div>
  );
};

const OrdersPage = () => {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const { orders, loading, totalPages, totalCount, refetch } = useOrders({
    page,
    status: statusFilter,
    search: debouncedSearch,
  });

  const handleFilterChange = (val) => {
    setStatusFilter(val);
    setPage(1);
  };

  const handleSearchChange = (val) => {
    setSearch(val);
    setPage(1);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-4">অর্ডার সমূহ</h1>
      <div className="card mb-4 space-y-4">
        <SearchBar value={search} onChange={handleSearchChange} />
        <FilterButtons active={statusFilter} onChange={handleFilterChange} />
      </div>
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          <OrdersTable orders={orders} onRowClick={setSelectedOrder} />
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalCount={totalCount}
            onPageChange={setPage}
          />
        </>
      )}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdate={refetch}
        />
      )}
    </div>
  );
};

const AdminDashboard = () => (
  <ProtectedRoute>
    <AdminLayout>
      <Routes>
        <Route index element={<DashboardHome />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminLayout>
  </ProtectedRoute>
);

export default AdminDashboard;
