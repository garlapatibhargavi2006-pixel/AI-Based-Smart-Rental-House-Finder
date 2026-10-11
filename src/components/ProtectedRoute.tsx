import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import type { UserType } from '@/types';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedTypes: UserType[];
}

export default function ProtectedRoute({ children, allowedTypes }: ProtectedRouteProps) {
  const { session, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-slate-500">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (profile && !allowedTypes.includes(profile.user_type)) {
    const dashboards: Record<string, string> = {
      tenant: '/tenant-dashboard',
      owner: '/owner-dashboard',
      admin: '/admin-dashboard',
    };
    return <Navigate to={dashboards[profile.user_type] || '/'} replace />;
  }

  return <>{children}</>;
}
