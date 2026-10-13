import { useState, useEffect } from 'react'
import { FiMail, FiLock } from 'react-icons/fi';
import { BiShow, BiHide } from 'react-icons/bi';
import { FcGoogle } from 'react-icons/fc'
import './Auth.css'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast'; // <-- INTEGRATE CONTEXT

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("Viewer");
    const [showPass, setShowPass] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false); // <-- TRACK FORM LOADER LOCALLY
    const navigate = useNavigate();
    const { login, logout, startGoogleLogin } = useAuth(); // <-- ACCESS AUTH LIFECYCLES
    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        const error = searchParams.get('error');
        const expired = searchParams.get('expired');
        if (expired === 'true') {
            toast.error("Your session has expired. Please log in again.");
            setSearchParams({}, { replace: true });
            return;
        }
        if (error === 'viewer_mismatch') {
            toast.error("This account does not have administrator privileges. Please switch to the User tab to log in.");
            setSearchParams({}, { replace: true });
        } else if (error === 'admin_mismatch') {
            toast.error("This account has administrator privileges. Please switch to the Admin tab to log in.");
            setSearchParams({}, { replace: true });
        } else if (error === 'account_not_found') {
            toast.error("Account does not exist. Please register first.");
            setSearchParams({}, { replace: true });
        } else if (error === 'email_exists') {
            toast.error("An account with this email address already exists. Please login instead.");
            setSearchParams({}, { replace: true });
        } else if (error === 'local_account') {
            toast.error("This email is registered with a password. Please use local login.");
            setSearchParams({}, { replace: true });
        } else if (error === 'google_failed') {
            toast.error("Google authentication failed. Please try again.");
            setSearchParams({}, { replace: true });
        }
    }, [searchParams, setSearchParams]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;
        if (!email || !password) {
            toast.error("Please fill in all fields");  
            return;
        }

        try {
            setIsSubmitting(true);
            // Execute the two-step verification sequence hidden within context (login -> restoreSession)
            const result = await login({ email, password, role });
            const loggedInRole = result?.user?.role;

            if (role === 'Admin' && loggedInRole === 'Viewer') {
                await logout();
                toast.error("This account does not have administrator privileges. Please switch to the User tab to log in.");
            } else if (role === 'Viewer' && loggedInRole !== 'Viewer') {
                await logout();
                toast.error("This account has administrator privileges. Please switch to the Admin tab to log in.");
            } else if (loggedInRole === 'Viewer') {
                navigate('/quotes');
            } else {
                navigate('/admin');
            }
        } catch (error) {
            // Renders backend structural ApiResponse error messages precisely
            toast.error(error?.message || "Authentication failed. Please check your credentials.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-shell">
                <div className="auth-card">
                    <div className="auth-header">
                        <h1>Welcome Back</h1>
                        <p>Login to continue.</p>
                    </div>

                    <div className="role-switch-container">
                        <button 
                            type="button" 
                            className={`role-switch-btn ${role === 'Viewer' ? 'active' : ''}`}
                            onClick={() => setRole('Viewer')}
                            disabled={isSubmitting}
                        >
                            User
                        </button>
                        <button 
                            type="button" 
                            className={`role-switch-btn ${role === 'Admin' ? 'active' : ''}`}
                            onClick={() => setRole('Admin')}
                            disabled={isSubmitting}
                        >
                            Admin
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="input-wrapper">
                            <FiMail className="input-icon" />
                            <input
                                value={email}
                                type="email"
                                placeholder="Email Address"
                                name="email"
                                required
                                disabled={isSubmitting}
                                onChange={(e) => { setEmail(e.target.value) }}
                            />
                        </div>

                        <div className="input-wrapper">
                            <FiLock className="input-icon" />
                            <input
                                value={password}
                                type={showPass ? "text" : "password"}
                                placeholder="Password"
                                name="password"
                                required
                                disabled={isSubmitting}
                                onChange={(e) => { setPassword(e.target.value) }}
                            />
                            <button
                                type="button"
                                className="password-toggle-btn"
                                onClick={() => setShowPass(!showPass)}
                                aria-label={showPass ? "Hide password" : "Show password"}
                            >
                                {showPass ? <BiShow /> : <BiHide />}
                            </button>
                        </div>

                        <button 
                            type="submit" 
                            className="auth-button primary"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Logging in..." : "Login"}
                        </button>

                        <div className="divider">
                            <span>or</span>
                        </div>

                        <button 
                            type="button" 
                            className="auth-button secondary" 
                            onClick={() => startGoogleLogin(role, 'login')}
                            disabled={isSubmitting}
                        >
                            <FcGoogle className="social-icon" />
                            <span>Google Login</span>
                        </button>
                    </form>
                    <p className="auth-footer">Don't have an account? <Link to="/register">Signup</Link></p>
                </div>
            </section>
        </main>
    )
}

export default Login;