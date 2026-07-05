import { useEffect } from 'react';

const TYPES = {
    error:   { bg: 'rgba(255,77,77,0.1)',   border: 'rgba(255,77,77,0.3)',   shadow: 'rgba(255,77,77,0.2)',   color: '#ff4d4d',   icon: 'ph-fill ph-warning-circle' },
    success: { bg: 'rgba(0,210,135,0.1)',   border: 'rgba(0,210,135,0.3)',   shadow: 'rgba(0,210,135,0.2)',  color: '#00d287',   icon: 'ph-fill ph-check-circle'   },
    info:    { bg: 'rgba(55,114,255,0.1)',  border: 'rgba(55,114,255,0.3)',  shadow: 'rgba(55,114,255,0.2)', color: '#3772ff',   icon: 'ph-fill ph-info'            },
    warning: { bg: 'rgba(255,200,0,0.1)',   border: 'rgba(255,200,0,0.3)',   shadow: 'rgba(255,200,0,0.2)',  color: '#ffcc00',   icon: 'ph-fill ph-warning'         },
};

export default function Toast({ message, type = 'error', onClose }) {
    const t = TYPES[type] || TYPES.error;

    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(() => onClose(), 4000);
        return () => clearTimeout(timer);
    }, [message]);

    if (!message) return null;

    return (
        <>
            <div style={{
                position: 'fixed',
                top: '1.5rem',
                left: '50%',
                transform: 'translateX(-50%)',
                background: t.bg,
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: `1px solid ${t.border}`,
                boxShadow: `0 8px 32px ${t.shadow}`,
                borderRadius: '14px',
                padding: '0.9rem 1.4rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.8rem',
                zIndex: 99999,
                minWidth: '280px',
                maxWidth: '500px',
                animation: 'toastSlideDown 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards'
            }}>
                <i className={t.icon} style={{ color: t.color, fontSize: '1.4rem', flexShrink: 0 }}></i>
                <span style={{ color: t.color, fontWeight: '600', fontSize: '0.9rem', flex: 1 }}>{message}</span>
                <button
                    onClick={onClose}
                    style={{ background: 'none', border: 'none', color: t.color, cursor: 'pointer', padding: '0', display: 'flex', opacity: 0.8 }}
                    type="button"
                >
                    <i className="ph ph-x" style={{ fontSize: '1.1rem' }}></i>
                </button>
            </div>
            <style>{`
                @keyframes toastSlideDown {
                    from { opacity: 0; transform: translate(-50%, -16px) scale(0.95); }
                    to   { opacity: 1; transform: translate(-50%, 0)     scale(1);    }
                }
            `}</style>
        </>
    );
}
