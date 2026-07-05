import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function TeacherDashboard() {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            if (!user || !['admin', 'teacher'].includes(user.role)) return;
            try {
                const token = localStorage.getItem('token');
                const res = await fetch('http://localhost:5000/api/stats/summary', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setStats(data.data.stats);
                }
            } catch (error) {
                console.error("Failed to fetch stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [user]);

    if (!user || !['admin', 'teacher'].includes(user.role)) {
         return <div style={{ color: 'var(--text-primary)', textAlign: 'center', marginTop: '2rem' }}>Access Denied. Instructor privileges required.</div>;
    }

    return (
        <div style={{ padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '2rem' }}>Instructor <span style={{ color: 'var(--accent-teal)' }}>Dashboard</span></h1>
            
            <div className="glass-panel" style={{ marginBottom: '3rem' }}>
                <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>Platform Metrics</h2>
                
                {loading ? (
                    <p style={{ color: 'var(--text-secondary)' }}>Loading statistics...</p>
                ) : stats ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
                        <div style={{ background: 'rgba(55, 114, 255, 0.1)', border: '1px solid #3772ff', borderRadius: '16px', padding: '2rem', textAlign: 'center' }}>
                            <h3 style={{ fontSize: '2.5rem', color: '#3772ff', marginBottom: '0.5rem' }}>{stats.totalUsers}</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>Total Students</p>
                        </div>
                        <div style={{ background: 'rgba(0, 210, 135, 0.1)', border: '1px solid #00d287', borderRadius: '16px', padding: '2rem', textAlign: 'center' }}>
                            <h3 style={{ fontSize: '2.5rem', color: '#00d287', marginBottom: '0.5rem' }}>{stats.totalCourses}</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>Active Courses</p>
                        </div>
                        <div style={{ background: 'rgba(255, 140, 0, 0.1)', border: '1px solid #ff8c00', borderRadius: '16px', padding: '2rem', textAlign: 'center' }}>
                            <h3 style={{ fontSize: '2.5rem', color: '#ff8c00', marginBottom: '0.5rem' }}>{stats.totalEnrollments}</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>Total Enrollments</p>
                        </div>
                        <div style={{ background: 'rgba(0, 224, 176, 0.1)', border: '1px solid var(--accent-teal)', borderRadius: '16px', padding: '2rem', textAlign: 'center' }}>
                            <h3 style={{ fontSize: '2.5rem', color: 'var(--accent-teal)', marginBottom: '0.5rem' }}>৳{stats.totalRevenue || 0}</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>Total Revenue</p>
                        </div>
                    </div>
                ) : (
                    <p style={{ color: 'var(--text-secondary)' }}>No statistics available.</p>
                )}
            </div>

            <div className="glass-panel">
                <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>Management Quick Links</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                    <Link to="/admin/courses" className="btn-primary" style={{ background: 'var(--input-bg)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}><i className="ph ph-books"></i> Manage Courses</Link>
                    <Link to="/admin/classes" className="btn-primary" style={{ background: 'var(--input-bg)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}><i className="ph ph-video"></i> Upload Classes</Link>
                    <Link to="/admin/exams" className="btn-primary" style={{ background: 'var(--input-bg)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}><i className="ph ph-exam"></i> Manage Exams</Link>
                    <Link to="/admin/notes" className="btn-primary" style={{ background: 'var(--input-bg)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}><i className="ph ph-file-text"></i> Upload Notes</Link>
                    <Link to="/admin/users" className="btn-primary" style={{ background: 'var(--input-bg)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}><i className="ph ph-users"></i> View Students</Link>
                </div>
            </div>
        </div>
    );
}
