import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { openAuthModal } from '../config';

const ROLE_DEFAULT_HOME = {
  EMPLOYER: '/employer/dashboard',
  ADMIN: '/admin/dashboard',
  JOBSEEKER: '/jobs',
};

const ProtectedRoute = ({ allowedRoles = [], children }) => {
  const { user, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      openAuthModal({ mode: 'login' });
    }
  }, [loading, isAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-screen pt-28 flex items-center justify-center bg-slate-50">
        <div className="text-slate-600 font-semibold animate-pulse">
          Verifying session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    const fallbackRoute = ROLE_DEFAULT_HOME[user?.role] || '/';
    return <Navigate to={fallbackRoute} replace />;
  }

  return children;
};

export default ProtectedRoute;