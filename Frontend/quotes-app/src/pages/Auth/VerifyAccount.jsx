import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { FiLock, FiRefreshCw, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import api from '../../api/axios';
import './Auth.css';

function VerifyAccount() {
    const { isAuthenticated, user, restoreSession, logout, loading } = useAuth();
    const [code, setCode] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const navigate = useNavigate();

    // Guards
    if (loading) {
        return (
            <main className="auth-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div className="auth-card" style={{ textAlign: 'center' }}>
                    <h2>Loading account details...</h2>
                </div>
            </main>
        );
    }
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    if (user && user.isVerified) {
        return <Navigate to="/admin" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;
        if (!code.trim() || code.length !== 6) {
            toast.error('Please enter a valid 6-digit verification code.');
            return;
        }

        try {
            setIsSubmitting(true);
            const response = await api.post('/auth/verify', { token: code.trim() });
            if (response.data?.success) {
                toast.success('Account verified successfully!');
                await restoreSession();
                navigate('/admin');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Verification failed. Please check the code.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResend = async () => {
        if (isResending) return;
        try {
            setIsResending(true);
            const response = await api.post('/auth/resend-verification');
            if (response.data?.success) {
                toast.success('A new verification code has been sent to your email.');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to resend verification code.');
        } finally {
            setIsResending(false);
        }
    };

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return (
        <main className="auth-page">
            <section className="auth-shell">
                <div className="auth-card">
                    <div className="auth-header">
                        <h1>Verify Your Account</h1>
                        <p>We've sent a 6-digit verification code to <strong>{user?.email}</strong>. Enter it below to unlock the dashboard.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="input-wrapper">
                            <FiLock className="input-icon" />
                            <input
                                type="text"
                                placeholder="6-Digit Code (e.g. 123456)"
                                maxLength={6}
                                value={code}
                                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                                required
                                disabled={isSubmitting || isResending}
                                aria-label="Enter email verification code"
                                style={{ letterSpacing: '2px', fontWeight: 'bold' }}
                            />
                        </div>

                        <button type="submit" className="auth-submit-btn" disabled={isSubmitting || isResending}>
                            {isSubmitting ? 'Verifying...' : 'Verify Account'}
                        </button>
                    </form>

                    <div className="auth-footer" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '24px' }}>
                        <button 
                            type="button" 
                            className="text-btn" 
                            onClick={handleResend} 
                            disabled={isSubmitting || isResending}
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', margin: '0 auto', background: 'none', border: 'none', color: 'var(--accent-blue)', cursor: 'pointer', fontSize: '0.875rem' }}
                        >
                            <FiRefreshCw className={isResending ? 'spin-animation' : ''} />
                            <span>{isResending ? 'Sending Code...' : 'Resend Verification Code'}</span>
                        </button>

                        <button 
                            type="button" 
                            className="text-btn" 
                            onClick={handleLogout}
                            disabled={isSubmitting || isResending}
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', margin: '0 auto', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.875rem' }}
                        >
                            <FiLogOut />
                            <span>Log Out</span>
                        </button>
                    </div>
                </div>
            </section>
        </main>
    );
}

export default VerifyAccount;
