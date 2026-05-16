import { toast } from 'react-toastify';

const baseConfig = {
  position: 'top-right',
  autoClose: 4000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
};

export const notifySuccess = (message, options = {}) =>
  toast.success(message, { ...baseConfig, ...options });

export const notifyError = (message, options = {}) =>
  toast.error(message, { ...baseConfig, ...options });

export const notifyInfo = (message, options = {}) =>
  toast.info(message, { ...baseConfig, ...options });

export const notifyWarning = (message, options = {}) =>
  toast.warning(message, { ...baseConfig, ...options });

const ToastNotification = null;

export default ToastNotification;
