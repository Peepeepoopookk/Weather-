'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { alertsStore } from '@/lib/alertsStore';

const NAV_ITEMS = [
    { label: 'Dashboard', href: '/' },
    { label: 'Forecast', href: '/forecast' },
    { label: 'Map', href: '/map' },
    { label: 'Alerts', href: '/alerts' },
];

export default function TopNav() {
    const pathname = usePathname();
    const router = useRouter();
    const [alertCount, setAlertCount] = useState(alertsStore.getCount());

    useEffect(() => {
        const unsub = alertsStore.subscribe(setAlertCount);
        return () => unsub();
    }, []);

    return (
        <header style={{
            position: 'sticky',
            top: 0,
            zIndex: 100,
            height: '64px',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 28px',
            background: 'rgba(8,12,24,0.75)',
            backdropFilter: 'blur(40px)',
            WebkitBackdropFilter: 'blur(40px)',
            borderBottom: '1px solid rgba(255,255,255,0.10)',
        }}>

            {/* ── Brand ──────────────────────────────────────────── */}
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
                {/* Spinning conic-gradient orb */}
                <div style={{ position: 'relative', width: '28px', height: '28px', flexShrink: 0 }}>
                    <div style={{
                        position: 'absolute', inset: 0,
                        borderRadius: '50%',
                        background: 'conic-gradient(from 0deg, #e8b84b, #a8d8f0, #7db89a, #e87d6a, #e8b84b)',
                        animation: 'orbSpin 20s linear infinite',
                        boxShadow: '0 0 18px rgba(232,184,75,0.35)',
                    }} />
                    <div style={{
                        position: 'absolute', inset: '3px',
                        borderRadius: '50%',
                        background: '#08101e',
                    }} />
                </div>
                <span style={{
                    fontFamily: "'Nunito', sans-serif",
                    fontWeight: 700,
                    fontSize: '18px',
                    color: 'var(--text-primary)',
                    letterSpacing: '-0.01em',
                }}>
                    Global Climate
                </span>
            </Link>

            {/* ── Center nav pills ───────────────────────────────── */}
            <nav style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '7px 16px',
                                borderRadius: '100px',
                                fontFamily: "'Quicksand', sans-serif",
                                fontSize: '11px',
                                fontWeight: 600,
                                letterSpacing: '0.10em',
                                textTransform: 'uppercase',
                                textDecoration: 'none',
                                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                                background: isActive ? 'var(--glass-high)' : 'transparent',
                                border: `1px solid ${isActive ? 'var(--glass-border-bright)' : 'transparent'}`,
                                transition: 'all 0.25s var(--ease-premium)',
                            }}
                        >
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            {/* ── Right actions ──────────────────────────────────── */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>

                {/* Alert bell */}
                <button
                    aria-label={alertCount > 0 ? `${alertCount} active alerts` : 'Alerts'}
                    onClick={() => router.push('/alerts')}
                    style={{
                        position: 'relative',
                        width: '36px', height: '36px',
                        borderRadius: '50%',
                        border: alertCount > 0
                            ? '1px solid rgba(232,125,106,0.35)'
                            : '1px solid var(--glass-border)',
                        background: alertCount > 0
                            ? 'rgba(232,125,106,0.08)'
                            : 'var(--glass-base)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer',
                        fontSize: '15px',
                        transition: 'all 0.25s var(--ease-premium)',
                    }}
                >
                    🔔
                    {alertCount > 0 && (
                        <span style={{
                            position: 'absolute', top: '-4px', right: '-4px',
                            minWidth: '17px', height: '17px', borderRadius: '9px',
                            background: 'var(--rose)', color: '#fff',
                            fontSize: '9px', fontFamily: "'Quicksand', sans-serif", fontWeight: 600,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            padding: '0 4px', letterSpacing: 0,
                            boxShadow: '0 0 8px rgba(232,125,106,0.6)',
                            animation: 'pulsingDot 2s infinite',
                        }}>
                            {alertCount > 9 ? '9+' : alertCount}
                        </span>
                    )}
                </button>

                {/* Settings */}
                <button
                    aria-label="Settings"
                    style={{
                        width: '36px', height: '36px',
                        borderRadius: '50%',
                        border: '1px solid var(--glass-border)',
                        background: 'var(--glass-base)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', fontSize: '15px',
                        transition: 'all 0.25s var(--ease-premium)',
                    }}
                >
                    ⚙️
                </button>
            </div>

            <style>{`
                @keyframes orbSpin {
                    from { transform: rotate(0deg); }
                    to   { transform: rotate(360deg); }
                }
            `}</style>
        </header>
    );
}
