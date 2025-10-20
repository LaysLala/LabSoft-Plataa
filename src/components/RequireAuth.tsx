import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';

interface RequireAuthProps {
  children: React.ReactNode;
  role?: string;
}

export function RequireAuth({ children, role }: RequireAuthProps) {
  const { session, role: userRole } = useAuthStore();

  if (!session) {
    return <Navigate to="/" replace />;
  }

  if (role && userRole !== role) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
