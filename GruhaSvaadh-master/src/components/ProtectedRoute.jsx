import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { cookie } = useAuth();

  if (!cookie) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(cookie.role)) {
    return <Navigate to="/" />;
  }

  return children;
};

export default ProtectedRoute;