import { useSearchParams, Link } from 'react-router-dom';

export default function PaymentFailed() {
    const [searchParams] = useSearchParams();
    const reason = searchParams.get('reason') || 'Unknown Error';

    return (
        <div style={{ padding: '6rem 2rem', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
            <div className="glass-panel" style={{ padding: '3rem 2rem' }}>
                <div style={{
                    width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(255, 60, 60, 0.1)', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem'
                }}>
                    <i className="ph-fill ph-x-circle" style={{ fontSize: '4rem', color: '#ff3c3c' }}></i>
                </div>
                
                <h1 style={{ marginBottom: '1rem', color: '#ff3c3c' }}>Payment Failed</h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    Unfortunately, your enrollment could not be processed.
                    <br/><br/>
                    <small>Reason: {reason}</small>
                </p>
                
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <Link to="/courses" className="btn-primary" style={{ padding: '1rem 2rem', background: 'var(--input-bg)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                        Browse Courses
                    </Link>
                </div>
            </div>
        </div>
    );
}
