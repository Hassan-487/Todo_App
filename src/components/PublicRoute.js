
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function PublicRoute({ children }) {
  const { isLoggedIn } = useAuth();

  return !isLoggedIn ? children : <Navigate to="/dashboard" />;
}

export default PublicRoute;
