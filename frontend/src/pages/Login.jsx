import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Toast from '../components/Toast';
import './Login.css';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [toast, setToast] = useState({ message: '', type: 'error' });
    const { login, loginWithGoogle } = useContext(AuthContext);
    const [loadingGoogle, setLoadingGoogle] = useState(false);
    const navigate = useNavigate();

    const showToast = (message, type = 'error') => setToast({ message, type });
    const clearToast = () => setToast({ message: '', type: 'error' });

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            
            if (res.ok && data.success) {
                login(data.data.user, data.data.token);
                navigate('/dashboard');
            } else {
                showToast(data.message || "Login failed");
            }
        } catch(err) {
            console.error(err);
            showToast("Error logging in. Please check your connection.");
        }
    };

    const handleGoogleLogin = async () => {
        setLoadingGoogle(true);
        const result = await loginWithGoogle();
        
        if (result.success) {
            navigate('/dashboard');
        } else {
            showToast(result.error || "Google login failed");
        }
        setLoadingGoogle(false);
    };

    return (
        <div className="login-container">
            <div className="glass-panel login-box">
                <h2>Account <span className="highlight">Access</span></h2>
                <p>Login to your LMS portal.</p>
                
                <form onSubmit={handleLogin} className="login-form">
                    <div className="input-group">
                        <label>Email / Username</label>
                        <div className="input-with-icon">
                            <i className="ph ph-user"></i>
                            <input 
                                type="text" 
                                placeholder="your@email.com or admin"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required 
                            />
                        </div>
                    </div>
                    
                    <div className="input-group">
                        <label>Password</label>
                        <div className="input-with-icon">
                            <i className="ph ph-lock"></i>
                            <input 
                                type="password" 
                                placeholder="Enter password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required 
                            />
                        </div>
                    </div>
                    
                    <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '1rem'}}>
                        Secure Login
                    </button>
                    
                    <div style={{ display: 'flex', alignItems: 'center', margin: '1.5rem 0' }}>
                        <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
                        <span style={{ padding: '0 1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>OR</span>
                        <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
                    </div>
                    
                    <button 
                        type="button" 
                        onClick={handleGoogleLogin}
                        disabled={loadingGoogle}
                        style={{ 
                            width: '100%', 
                            justifyContent: 'center', 
                            background: 'white', 
                            color: '#1a202c', 
                            border: '1px solid #dcdfe6',
                            padding: '0.7rem 1.6rem',
                            borderRadius: '30px',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            cursor: loadingGoogle ? 'not-allowed' : 'pointer',
                            opacity: loadingGoogle ? 0.7 : 1
                        }}
                    >
                        {loadingGoogle ? <i className="ph ph-spinner ph-spin"></i> : <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{width: 18, height: 18}} />}
                        Sign in with Google
                    </button>
                    
                    <div className="login-footer" style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                        <p>Don't have an account? <Link to="/signup" style={{ color: 'var(--accent-teal)' }}>Sign up</Link></p>
                    </div>
                </form>
            </div>

            <Toast message={toast.message} type={toast.type} onClose={clearToast} />
        </div>
    );
}
