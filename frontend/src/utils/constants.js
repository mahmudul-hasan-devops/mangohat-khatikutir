export const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

export const WHATSAPP_NUMBER =
  process.env.REACT_APP_WHATSAPP_NUMBER || '8801700000000';

export const SESSION_TIMEOUT_MINUTES = parseInt(
  process.env.REACT_APP_SESSION_TIMEOUT || '30',
  10
);

export const DELIVERY_CHARGE = 150;

export const PACKAGES = [
  { weight: 5, price: 550, label: '৫ কেজি বক্স' },
  { weight: 10, price: 1100, label: '১০ কেজি বক্স' },
  { weight: 20, price: 2200, label: '২০ কেজি বক্স' },
];

export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

export const STATUS_LABELS = {
  pending: 'অপেক্ষমান',
  confirmed: 'কনফার্ম',
  shipped: 'পাঠানো হয়েছে',
  delivered: 'ডেলিভারি সম্পন্ন',
  cancelled: 'বাতিল',
};

export const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  confirmed: 'bg-blue-100 text-blue-800 border-blue-300',
  shipped: 'bg-purple-100 text-white border-purple-700 !bg-purple-600',
  delivered: 'bg-green-100 text-white border-green-700 !bg-green-600',
  cancelled: 'bg-red-100 text-white border-red-700 !bg-red-600',
};

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'mh_access_token',
  REFRESH_TOKEN: 'mh_refresh_token',
  USER: 'mh_user',
  LAST_ACTIVITY: 'mh_last_activity',
};

export const ALLOWED_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};
