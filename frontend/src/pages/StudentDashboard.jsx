import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function StudentDashboard() {
    const { user } = useContext(AuthContext);
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEnrollments = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch('http://localhost:5000/api/enrollments/my-enrollments', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setEnrollments(data.data.enrollments || []);
                }
            } catch (error) {
                console.error('Failed to fetch enrollments', error);
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchEnrollments();
    }, [user]);

    if (!user) return <div style={{ color: 'var(--text-primary)', textAlign: 'center', marginTop: '2rem' }}>Please log in to view your dashboard.</div>;

    return (
        <div style={{ padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '0.5rem' }}>Welcome back, <span style={{ color: 'var(--accent-teal)' }}>{user.name}</span>!</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '3rem' }}>
                You are enrolled in {enrollments.length} course(s). Access notes and exams from each course below.
            </p>

            <div className="glass-panel" style={{ marginBottom: '3rem' }}>
                <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                    <i className="ph ph-graduation-cap" style={{ color: 'var(--accent-teal)', marginRight: '0.5rem' }}></i>
                    Your Enrolled Courses
                </h2>

                {loading ? (
                    <p style={{ color: 'var(--text-secondary)' }}>Loading your courses...</p>
                ) : enrollments.length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                        {enrollments.map((enr) => {
                            const courseId = enr.course?._id;
                            return (
                                <div key={enr._id} style={{
                                    background: 'var(--input-bg)',
                                    borderRadius: '16px',
                                    padding: '1.5rem',
                                    border: '1px solid var(--border-color)',
                                    transition: 'transform 0.3s'
                                }}>
                                    <div style={{ marginBottom: '1rem' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                                            <span style={{ padding: '0.2rem 0.6rem', background: 'rgba(0,224,176,0.1)', color: 'var(--accent-teal)', borderRadius: '6px', fontSize: '0.8rem' }}>
                                                {enr.course?.classType}
                                            </span>
                                        </div>
                                        <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.4rem', fontSize: '1.05rem' }}>
                                            {enr.course?.title || 'Unknown Course'}
                                        </h3>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                                            <i className="ph ph-calendar"></i> Enrolled: {new Date(enr.enrollmentDate || enr.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                                        <Link to={`/course/${courseId}/learn`} className="btn-primary" style={{
                                            padding: '0.6rem 0.5rem', fontSize: '0.78rem', textAlign: 'center',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem'
                                        }}>
                                            <i className="ph ph-play-circle"></i> Lectures
                                        </Link>
                                        <Link to={`/notes/${courseId}`} className="btn-primary" style={{
                                            padding: '0.6rem 0.5rem', fontSize: '0.78rem', textAlign: 'center',
                                            background: 'rgba(55, 114, 255, 0.15)', color: 'var(--icon-blue)', border: '1px solid rgba(55,114,255,0.3)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem'
                                        }}>
                                            <i className="ph ph-file-text"></i> Notes
                                        </Link>
                                        <Link to={`/exams?courseId=${courseId}`} className="btn-primary" style={{
                                            padding: '0.6rem 0.5rem', fontSize: '0.78rem', textAlign: 'center',
                                            background: 'rgba(0, 210, 135, 0.1)', color: '#00d287', border: '1px solid rgba(0,210,135,0.3)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem'
                                        }}>
                                            <i className="ph ph-exam"></i> Exams
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <i className="ph ph-books" style={{ fontSize: '3rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '1rem' }}></i>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>You haven't enrolled in any courses yet.</p>
                        <Link to="/courses" className="btn-primary">Browse Courses</Link>
                    </div>
                )}
            </div>

            <div className="glass-panel">
                <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>Quick Actions</h2>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <Link to="/profile" className="btn-primary" style={{ background: '#ff8c00', color: '#fff' }}>
                        <i className="ph ph-user"></i> My Profile
                    </Link>
                    <Link to="/exams" className="btn-primary" style={{ background: 'rgba(0, 210, 135, 0.1)', color: '#00d287', border: '1px solid rgba(0,210,135,0.3)' }}>
                        <i className="ph ph-exam"></i> All My Exams
                    </Link>
                    <Link to="/courses" className="btn-primary" style={{ background: 'var(--input-bg)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                        <i className="ph ph-books"></i> Browse Courses
                    </Link>
                </div>
            </div>
        </div>
    );
}
