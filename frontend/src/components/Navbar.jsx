import { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import './Navbar.css';

export default function Navbar() {
    const { user, logout } = useContext(AuthContext);
    const { isDark, toggleTheme } = useContext(ThemeContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    const isActive = (path) => {
        if (path === '/') return location.pathname === '/';
        return location.pathname.startsWith(path);
    };

    return (
        <nav className="navbar">
            <Link to="/" className="logo" onClick={scrollToTop}>
                <div className="logo-icon">
                    <i className="ph ph-shield-chevron"></i>
                </div>
                <div className="logo-text">
                    <h2>ScholarSphere</h2>
                    <p>LMS PORTAL</p>
                </div>
            </Link>
            
            <ul className="nav-links">
                <li><Link to="/" onClick={scrollToTop} className={isActive('/') ? 'active' : ''}><i className="ph ph-house"></i> HOME</Link></li>
                {/* COURSES — visible to everyone except teachers (they teach, not buy) */}
                {user?.role !== 'teacher' && <li><Link to="/courses" onClick={scrollToTop} className={isActive('/courses') ? 'active' : ''}><i className="ph ph-books"></i> COURSES</Link></li>}
                {/* EXAMS — students and admins only */}
                {user && user.role !== 'teacher' && <li><Link to="/exams" onClick={scrollToTop} className={isActive('/exams') ? 'active' : ''}><i className="ph ph-exam"></i> EXAMS</Link></li>}
                {/* NOTES — all logged-in users */}
                {user && <li><Link to="/notes" onClick={scrollToTop} className={isActive('/notes') ? 'active' : ''}><i className="ph ph-notebook"></i> NOTES</Link></li>}
                {/* Q&A — students and teachers (teachers answer, students ask) */}
                {user && (user.role === 'student' || user.role === 'teacher') && <li><Link to="/qna" onClick={scrollToTop} className={isActive('/qna') ? 'active' : ''}><i className="ph ph-chat-dots"></i> Q&A</Link></li>}
                {/* DASHBOARD — students only */}
                {user && user.role === 'student' && <li><Link to="/dashboard" onClick={scrollToTop} className={isActive('/dashboard') ? 'active' : ''}><i className="ph ph-student"></i> DASHBOARD</Link></li>}
                {/* INSTRUCTOR PANEL — teachers and admins */}
                {user && ['teacher', 'admin'].includes(user.role) && <li><Link to="/teacher-dashboard" onClick={scrollToTop} className={isActive('/teacher-dashboard') ? 'active' : ''}><i className="ph ph-chalkboard-teacher"></i> INSTRUCTOR</Link></li>}
                {/* PROFILE — all logged-in users */}
                {user && <li><Link to="/profile" onClick={scrollToTop} className={isActive('/profile') ? 'active' : ''}><i className="ph ph-user-circle"></i> PROFILE</Link></li>}
            </ul>
            
            <div className="nav-actions">
                {/* Theme toggle */}
                <button
                    className="theme-toggle"
                    onClick={toggleTheme}
                    title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                    aria-label="Toggle theme"
                >
                    <span className="knob">
                        {isDark ? '🌙' : '☀️'}
                    </span>
                </button>

                {user ? (
                    <button onClick={handleLogout} className="btn-primary" style={{backgroundColor: '#ff4d4d', color: '#fff'}}><i className="ph ph-sign-out"></i> LOGOUT</button>
                ) : (
                    <>
                        <Link to="/login" className="btn-primary"><i className="ph ph-sign-in"></i> LOGIN</Link>
                    </>
                )}
            </div>
        </nav>
    );
}
