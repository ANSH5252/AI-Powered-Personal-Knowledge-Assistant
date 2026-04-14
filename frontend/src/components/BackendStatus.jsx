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
            className="fixed bottom-4 left-4 z-50 flex items-center gap-2 select-none"
            title={config.label}
            style={{ opacity: 0.65 }}
        >
            {/* Pulsing ring */}
            <span className="relative flex h-2 w-2">
                {status !== 'offline' && (
                    <span
                        className="absolute inline-flex h-full w-full rounded-full animate-ping"
                        style={{ backgroundColor: config.pulse, opacity: 0.75 }}
                    />
                )}
                <span
                    className="relative inline-flex rounded-full h-2 w-2"
                    style={{ backgroundColor: config.color }}
                />
            </span>
            <span
                className="text-[10px] font-medium tracking-wide hidden sm:block"
                style={{ color: config.color }}
            >
                {config.label}
            </span>
        </div>
    );
}
