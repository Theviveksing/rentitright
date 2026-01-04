import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';


export default function ProtectedRoute() {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <div className="container" style={{ paddingTop: '100px' }}>Loading...</div>;
    }

    if (!user) {
        // Redirect to auth page, saving the location they were trying to go to
        return <Navigate to="/auth" state={{ from: location }} replace />;
    }

    return <Outlet />;
}
