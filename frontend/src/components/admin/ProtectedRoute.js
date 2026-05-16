import React from 'react';
import useAuth from '../../hooks/useAuth';
import AdminLogin from './AdminLogin';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <AdminLogin />;
};

export default ProtectedRoute;
