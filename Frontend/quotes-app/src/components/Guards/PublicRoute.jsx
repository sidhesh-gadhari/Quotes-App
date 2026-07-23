import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function PublicRoute({ children }) {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) {
        return (
            <div className="auth-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div className="auth-card" style={{ textAlign: 'center' }}>
                    <h2>Synchronizing session...</h2>
                </div>
            </div>
        );
    }

    return isAuthenticated ? <Navigate to={user?.role === 'Viewer' ? "/quotes" : "/admin"} replace /> : children;
}

export default PublicRoute;