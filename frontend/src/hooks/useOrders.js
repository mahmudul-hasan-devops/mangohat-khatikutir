import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import adminService from '../services/adminService';

const useOrders = (filters) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, page_size: 20 };
      if (filters.status && filters.status !== 'all') params.status = filters.status;
      if (filters.search) params.search = filters.search;

      const data = await adminService.getOrders(params);
      setOrders(data.results || []);
      setTotalPages(data.total_pages || 1);
      setTotalCount(data.count || 0);
    } catch (err) {
      toast.error('অর্ডার লোড করতে ব্যর্থ');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [filters.page, filters.status, filters.search]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return { orders, loading, totalPages, totalCount, refetch: fetchOrders };
};

export default useOrders;
