import { useFlowStore } from '../store/useFlowStore';

export default function ToastContainer() {
    const { toasts, removeToast } = useFlowStore();

    const icons = {
        success: '✓',
        error: '✕',
        info: 'ℹ',
        warning: '⚠',
    };

    return (
        <div className="toast-container">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={`toast ${toast.type}`}
                    onClick={() => removeToast(toast.id)}
                    style={{ cursor: 'pointer' }}
                >
                    <span style={{
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        background: toast.type === 'success' ? 'rgba(16,185,129,0.2)' :
                            toast.type === 'error' ? 'rgba(239,68,68,0.2)' :
                                toast.type === 'warning' ? 'rgba(245,158,11,0.2)' : 'rgba(6,182,212,0.2)',
                        color: toast.type === 'success' ? 'var(--accent-success)' :
                            toast.type === 'error' ? 'var(--accent-danger)' :
                                toast.type === 'warning' ? 'var(--accent-warning)' : 'var(--accent-secondary)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 11,
                        fontWeight: 700,
                        flexShrink: 0,
                    }}>
                        {icons[toast.type] || 'ℹ'}
                    </span>
                    <span style={{ flex: 1 }}>{toast.message}</span>
                </div>
            ))}
        </div>
    );
}
