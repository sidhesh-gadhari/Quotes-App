import { useState } from 'react'
import { FiMail, FiLock } from 'react-icons/fi';
import { BiShow, BiHide } from 'react-icons/bi';
import { FcGoogle } from 'react-icons/fc'
import './Auth.css'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'; // <-- INTEGRATE CONTEXT

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("Viewer");
    const [showPass, setShowPass] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false); // <-- TRACK FORM LOADER LOCALLY
    const navigate = useNavigate();
    const { login, startGoogleLogin } = useAuth(); // <-- ACCESS AUTH LIFECYCLES

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            alert("Please fill in all fields");  
            return;
        }

        try {
            setIsSubmitting(true);
            // Execute the two-step verification sequence hidden within context (login -> restoreSession)
            const result = await login({ email, password });
            const loggedInRole = result?.user?.role;

            if (role === 'Admin' && loggedInRole === 'Viewer') {
                alert("This account does not have administrator privileges. Redirecting to Normal User feed.");
                navigate('/quotes');
            } else if (role === 'Viewer' && loggedInRole !== 'Viewer') {
                alert("Administrator account detected. Accessing Admin Dashboard.");
                navigate('/admin');
            } else if (loggedInRole === 'Viewer') {
                navigate('/quotes');
            } else {
                navigate('/admin');
            }
        } catch (error) {
            // Renders backend structural ApiResponse error messages precisely
            alert(error?.message || "Authentication failed. Please check your credentials.");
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
                        >
                            User
                        </button>
                        <button 
                            type="button" 
                            className={`role-switch-btn ${role === 'Admin' ? 'active' : ''}`}
                            onClick={() => setRole('Admin')}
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
                            onClick={startGoogleLogin} // <-- DELEGATES BROWSER LOCATION LIFECYCLE DIRECTLY
                            disabled={isSubmitting}
                        >
                            <FcGoogle className="social-icon" />
                            <span>Google Login</span>
                        </button>
                    </form>
                    <p className="auth-footer">Don't have an account? <Link to="/">Signup</Link></p>
                </div>
            </section>
        </main>
    )
}

export default Login;