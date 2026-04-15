import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL;

export default function BackendStatus() {
    const [status, setStatus] = useState('checking'); // 'checking' | 'online' | 'offline'

    useEffect(() => {
        const check = async () => {
            try {
                const res = await fetch(`${API}/api/health`, { signal: AbortSignal.timeout(8000) });
                setStatus(res.ok ? 'online' : 'offline');
            } catch {
                setStatus('offline');
            }
        };
        check();
        const interval = setInterval(check, 30000); // re-check every 30s
        return () => clearInterval(interval);
    }, []);

    const config = {
        online:   { color: '#22c55e', label: 'Server online',  pulse: 'rgba(34,197,94,0.4)'  },
        offline:  { color: '#ef4444', label: 'Server offline', pulse: 'rgba(239,68,68,0.4)'   },
        checking: { color: '#94a3b8', label: 'Checking...',    pulse: 'rgba(148,163,184,0.3)' },
    }[status];

    return (
        <div
            title={config.label}
            style={{
                position: 'fixed',
                bottom: '16px',
                left: '16px',
                zIndex: 50,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                userSelect: 'none',
                opacity: 0.65,
            }}
        >
            {/* Pulsing ring */}
            <span style={{ position: 'relative', display: 'flex', height: '8px', width: '8px' }}>
                {status !== 'offline' && (
                    <span
                        className="backend-ping"
                        style={{
                            position: 'absolute',
                            display: 'inline-flex',
                            height: '100%',
                            width: '100%',
                            borderRadius: '9999px',
                            backgroundColor: config.pulse,
                            opacity: 0.75,
                        }}
                    />
                )}
                <span
                    style={{
                        position: 'relative',
                        display: 'inline-flex',
                        borderRadius: '9999px',
                        height: '8px',
                        width: '8px',
                        backgroundColor: config.color,
                    }}
                />
            </span>
            <span
                style={{
                    fontSize: '10px',
                    fontWeight: 500,
                    letterSpacing: '0.05em',
                    color: config.color,
                }}
            >
                {config.label}
            </span>
        </div>
    );
}
