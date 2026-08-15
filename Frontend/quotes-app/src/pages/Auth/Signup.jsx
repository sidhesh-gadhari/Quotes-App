import { useState } from 'react'
import { FiMail, FiLock, FiUser } from 'react-icons/fi';
import { BiShow, BiHide } from 'react-icons/bi';
import { FcGoogle } from 'react-icons/fc'
import './Auth.css'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast'; // <-- INTEGRATE CONTEXT

function Signup() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [role, setRole] = useState("Viewer");
    const [showPass, setShowPass] = useState(false);
    const [showCnfrm, setShowCnfrm] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false); // <-- TRACK FORM LOADER LOCALLY
    const navigate = useNavigate();
    const { signup, startGoogleLogin } = useAuth(); // <-- ACCESS AUTH LIFECYCLES

    const passwordChecks = [
        { label: 'At least 8 characters', passed: password.length >= 8 && password.length <= 15 },
        { label: 'One uppercase letter', passed: /[A-Z]/.test(password) },
        { label: 'One number', passed: /\d/.test(password) },
        { label: 'One special character', passed: /[^A-Za-z0-9]/.test(password) },
    ]

    const getConfirmBorderClass = () => {
        if (!confirmPassword) return "input-wrapper";

        const isMatchingSoFar = password.slice(0, confirmPassword.length) === confirmPassword;
        if (!isMatchingSoFar) return "input-wrapper border-red";
        if (password === confirmPassword) return "input-wrapper border-green";
        return "input-wrapper border-typing";
    }        

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;
        if (!name || !email || !password || !confirmPassword) {
            toast.error("Please fill in all fields");  
            return;
        }
        if (password !== confirmPassword) {
            toast.error("Passwords do not match");
            return;  
        }

        // Catch basic client rules before running network transport loops
        const checksPassed = passwordChecks.every(check => check.passed);
        if (!checksPassed) {
            toast.error("Password does not meet validation complexity parameters.");
            return;
        }

        try {
            setIsSubmitting(true);
            const response = await signup({ name, email, password, role });
            
            // Backend architecture logic flow requirement: Signup finishes -> Alert User -> Send to Login
            toast.success(response?.message || "User account registered successfully.");
            navigate('/login');
        } catch (error) {
            // Capture database structural rejection error arrays cleanly (duplicate emails, invalid syntax)
            toast.error(error?.message || "Registration failed due to server rejection.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-shell">
                <div className="auth-card">
                    <div className="auth-header">
                        <h1>Create Account</h1>
                        <p>Create your account to continue.</p>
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
                            <FiUser className="input-icon" />
                            <input
                                value={name}
                                type="text"
                                placeholder="Full Name"
                                name="name"
                                required
                                disabled={isSubmitting}
                                onChange={(e) => { setName(e.target.value) }}
                            />
                        </div>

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

                        <div className={getConfirmBorderClass()}>
                            <FiLock className="input-icon" />
                            <input
                                value={confirmPassword}
                                type={showCnfrm ? "text" : "password"}
                                placeholder="Confirm Password"
                                name="confirmPassword"
                                required
                                disabled={isSubmitting}
                                onChange={(e) => { setConfirmPassword(e.target.value) }}
                            />
                            <button
                                type="button"
                                className="password-toggle-btn"
                                onClick={() => setShowCnfrm(!showCnfrm)}
                                aria-label={showCnfrm ? "Hide confirm password" : "Show confirm password"}
                            >
                                {showCnfrm ? <BiShow /> : <BiHide />}
                            </button>
                        </div>

                        {password && (<ul className="checklist">
                            {passwordChecks.map((item) => (
                                <li key={item.label} className={`checklist-item ${item.passed ? 'active' : ''}`}>
                                    <span className="check-icon">✔</span>
                                    <span>{item.label}</span>
                                </li>
                            ))}
                        </ul>)}

                        <button 
                            type="submit" 
                            className="auth-button primary"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Creating account..." : "Signup"}
                        </button>

                        <div className="divider">
                            <span>or</span>
                        </div>

                        <button 
                            type="button" 
                            className="auth-button secondary" 
                            onClick={() => startGoogleLogin(role, 'signup')}
                            disabled={isSubmitting}
                        >
                            <FcGoogle className="social-icon" />
                            <span>Google Signup</span>
                        </button>
                    </form>
                    <p className="auth-footer">Already have an account? <Link to="/login">Login</Link></p>
                </div>
            </section>
        </main>
    )
}

export default Signup;