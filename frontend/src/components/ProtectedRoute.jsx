import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useContext(AuthContext);

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', color: '#fff' }}>
                <p>Loading session...</p>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && allowedRoles.length > 0) {
        const hasPermission = allowedRoles.includes(user?.role) || user?.role === 'admin';
        if (!hasPermission) {
            return (
                <div style={{ textAlign: 'center', padding: '80px 20px', minHeight: '60vh', color: '#fff' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '16px' }}>Access Denied</h2>
                    <p style={{ color: '#aaa' }}>You do not have sufficient permissions to view this dashboard.</p>
                </div>
            );
        }
    }

    return children;
};

export default ProtectedRoute;
