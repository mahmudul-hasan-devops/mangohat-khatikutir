import api from './api';

const adminService = {
  getOrders: async (params = {}) => {
    const response = await api.get('/admin/orders/', { params });
    return response.data;
  },

  getOrder: async (id) => {
    const response = await api.get(`/admin/orders/${id}/`);
    return response.data;
  },

  updateOrderStatus: async (id, status, adminNotes = '') => {
    const data = { status };
    if (adminNotes) data.admin_notes = adminNotes;
    const response = await api.patch(`/admin/orders/${id}/status/`, data);
    return response.data;
  },

  verifyPayment: async (id, adminNotes = '') => {
    const data = {};
    if (adminNotes) data.admin_notes = adminNotes;
    const response = await api.post(`/admin/orders/${id}/verify-payment/`, data);
    return response.data;
  },

  getDashboardStats: async () => {
    const response = await api.get('/dashboard/stats/');
    return response.data;
  },
};

export default adminService;
