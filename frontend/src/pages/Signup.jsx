import { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Toast from '../components/Toast';
import './Login.css';

export default function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [toast, setToast] = useState({ message: '', type: 'error' });
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const showToast = (message, type = 'error') => setToast({ message, type });
    const clearToast = () => setToast({ message: '', type: 'error' });

    const handleSignup = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/users/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            const data = await res.json();
            
            if (res.ok && data.success) {
                login(data.data.user, data.data.token);
                navigate('/dashboard');
            } else {
                showToast(data.message || "Signup failed");
            }
        } catch(err) {
            console.error(err);
            showToast("Error signing up. Please check your connection.");
        }
    };

    return (
        <div className="login-container">
            <div className="glass-panel login-box" style={{ marginTop: '2rem', marginBottom: '2rem' }}>
                <h2>Join <span className="highlight">ScholarSphere</span></h2>
                <p>Create your new LMS account.</p>
                
                <form onSubmit={handleSignup} className="login-form">
                    <div className="input-group">
                        <label>Full Name</label>
                        <div className="input-with-icon">
                            <i className="ph ph-user"></i>
                            <input 
                                type="text" 
                                placeholder="John Doe"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required 
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Email Address</label>
                        <div className="input-with-icon">
                            <i className="ph ph-envelope"></i>
                            <input 
                                type="email" 
                                placeholder="student@scholarsphere.com"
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
                                placeholder="Create a strong password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required 
                            />
                        </div>
                    </div>
                    
                    <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '1rem'}}>
                        Create Account
                    </button>
                    
                    <div className="login-footer" style={{ marginTop: '1rem', textAlign: 'center' }}>
                        <p>Already have an account? <Link to="/login" style={{ color: 'var(--accent-teal)' }}>Login</Link></p>
                    </div>
                </form>
            </div>

            <Toast message={toast.message} type={toast.type} onClose={clearToast} />
        </div>
    );
}
