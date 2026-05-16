import api from './api';

const orderService = {
  createOrder: async (data) => {
    const response = await api.post('/orders/', data);
    return response.data;
  },

  getPaymentInfo: async () => {
    const response = await api.get('/orders/payment-info/');
    return response.data;
  },
};

export default orderService;
