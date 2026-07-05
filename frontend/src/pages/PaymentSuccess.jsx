import { useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';

export default function PaymentSuccess() {
    const [searchParams] = useSearchParams();
    const tranId = searchParams.get('tranId');

    return (
        <div style={{ padding: '6rem 2rem', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
            <div className="glass-panel" style={{ padding: '3rem 2rem' }}>
                <div style={{
                    width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(0, 210, 135, 0.1)', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem'
                }}>
                    <i className="ph-fill ph-check-circle" style={{ fontSize: '4rem', color: '#00d287' }}></i>
                </div>
                
                <h1 style={{ marginBottom: '1rem', color: 'var(--accent-teal)' }}>Payment Successful!</h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    Welcome aboard! Your course enrollment is confirmed. 
                    <br/><br/>
                    <small>Transaction ID: {tranId || 'N/A'}</small>
                </p>
                
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <Link to="/dashboard" className="btn-primary" style={{ padding: '1rem 2rem' }}>
                        Go to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
}
