import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function ProtectedRoute() {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: '#06080c',
                color: '#ffffff',
                fontFamily: 'Inter, sans-serif'
            }}>
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '1.5rem',
                    padding: '2.5rem',
                    borderRadius: '1.25rem',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    width: 'min(90%, 320px)'
                }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        border: '3px solid rgba(99, 102, 241, 0.1)',
                        borderTopColor: '#6366f1',
                        animation: 'spin 1s linear infinite',
                    }} />
                    <style>{`
                        @keyframes spin {
                            to { transform: rotate(360deg); }
                        }
                    `}</style>
                    <h3 style={{
                        margin: 0,
                        fontSize: '1rem',
                        fontWeight: 500,
                        color: 'rgba(255, 255, 255, 0.85)',
                        letterSpacing: '0.025em'
                    }}>
                        Verifying session...
                    </h3>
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
 
    return <Outlet />;
}

export default ProtectedRoute;