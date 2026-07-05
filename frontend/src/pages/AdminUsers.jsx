import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function AdminUsers() {
    const { user } = useContext(AuthContext);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('token');
            // Assuming the backend has /api/users/all or something, or we list them. Let's use the standard fetch.
            const res = await fetch('http://localhost:5000/api/users', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setUsers(data.data.users || data.data || []);
            }
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user && user.role === 'admin') fetchUsers();
    }, [user]);

    if (!user || user.role !== 'admin') return <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-primary)' }}>Access Denied</div>;

    return (
        <div style={{ padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '2rem' }}>Manage <span style={{ color: 'var(--accent-teal)' }}>Users</span></h1>

            <div className="glass-panel">
                {loading ? <p style={{ color: 'var(--text-secondary)' }}>Loading students...</p> : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-primary)' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--card-border)', textAlign: 'left' }}>
                                <th style={{ padding: '1rem' }}>Name</th>
                                <th style={{ padding: '1rem' }}>Email</th>
                                <th style={{ padding: '1rem' }}>Role</th>
                                <th style={{ padding: '1rem' }}>Purchased Courses</th>
                                <th style={{ padding: '1rem' }}>Registered</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '1rem' }}>{u.name}</td>
                                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{u.email}</td>
                                    <td style={{ padding: '1rem' }}><span style={{ 
                                        padding: '0.2rem 0.5rem', 
                                        borderRadius: '4px', 
                                        background: u.role === 'admin' ? 'rgba(255, 60, 60, 0.2)' : 'rgba(0, 210, 135, 0.2)',
                                        color: u.role === 'admin' ? '#ff3c3c' : '#00d287'
                                    }}>{u.role}</span></td>
                                    <td style={{ padding: '1rem' }}>{u.purchasedCourses?.length || 0}</td>
                                    <td style={{ padding: '1rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
