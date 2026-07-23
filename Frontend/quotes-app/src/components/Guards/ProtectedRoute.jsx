import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function ProtectedRoute() {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) {
        return (
            <div className="auth-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div className="auth-card" style={{ textAlign: 'center' }}>
                    <h2>Verifying session...</h2>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (user && !user.isVerified) {
        return <Navigate to="/verify-account" replace />;
    }

    if (user && user.role === 'Viewer' && window.location.pathname.startsWith('/admin')) {
        return <Navigate to="/quotes" replace />;
    }

    if (user && user.role !== 'Viewer' && !window.location.pathname.startsWith('/admin') && window.location.pathname !== '/verify-account') {
        return <Navigate to="/admin" replace />;
    }
 
    return <Outlet />;
}

export default ProtectedRoute;