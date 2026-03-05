'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_SECTIONS = [
    {
        label: 'Main',
        items: [
            { icon: '◈', label: 'Dashboard', href: '/' },
            { icon: '◷', label: 'Forecast', href: '/forecast' },
            { icon: '◎', label: 'Map View', href: '/map' },
        ],
    },
    {
        label: 'Data',
        items: [
            { icon: '△', label: 'Alerts', href: '/alerts' },
            { icon: '▦', label: 'Analytics', href: '/analytics' },
            { icon: '◉', label: 'Live Feed', href: '/live-feed' },
        ],
    },
];

export default function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const pathname = usePathname();
    const width = collapsed ? '64px' : '260px';

    return (
        <>
            <aside className="app-sidebar" style={{ width, minWidth: width }}>

                {/* Collapse toggle */}
                <button
                    onClick={() => setCollapsed(c => !c)}
                    aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    style={{
                        margin: '16px 12px',
                        height: '32px',
                        borderRadius: '8px',
                        border: '1px solid var(--glass-border)',
                        background: 'var(--glass-base)',
                        color: 'var(--text-tertiary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: collapsed ? 'center' : 'flex-end',
                        padding: '0 10px',
                        transition: 'all var(--t-base)',
                        fontFamily: "'Quicksand', sans-serif",
                        fontSize: '12px',
                        flexShrink: 0,
                    }}
                >
                    {collapsed ? '›' : '‹'}
                </button>

                {/* Nav sections */}
                <nav style={{ flex: 1, padding: '0 10px', overflowY: 'auto' }}>
                    {NAV_SECTIONS.map(section => (
                        <div key={section.label} style={{ marginBottom: '24px' }}>
                            {/* Section label */}
                            {!collapsed && (
                                <p style={{
                                    fontFamily: "'Quicksand', sans-serif",
                                    fontSize: '9px',
                                    fontWeight: 600,
                                    letterSpacing: '0.30em',
                                    textTransform: 'uppercase',
                                    color: 'var(--text-tertiary)',
                                    padding: '0 10px',
                                    marginBottom: '6px',
                                }}>
                                    {section.label}
                                </p>
                            )}

                            {section.items.map(item => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        title={collapsed ? item.label : undefined}
                                        style={{
                                            position: 'relative',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            height: '40px',
                                            padding: '0 10px',
                                            borderRadius: '12px',
                                            textDecoration: 'none',
                                            marginBottom: '2px',
                                            overflow: 'hidden',
                                            color: isActive ? 'var(--amber)' : 'var(--text-secondary)',
                                            background: isActive ? 'var(--glass-mid)' : 'transparent',
                                            border: `1px solid ${isActive ? 'rgba(232,184,75,0.18)' : 'transparent'}`,
                                            boxShadow: isActive ? 'inset 0 0 20px rgba(232,184,75,0.04)' : 'none',
                                            transition: 'all 0.3s var(--ease-premium)',
                                            justifyContent: collapsed ? 'center' : 'flex-start',
                                        }}
                                    >
                                        {/* Amber gradient wash for active */}
                                        {isActive && (
                                            <span style={{
                                                position: 'absolute', inset: 0,
                                                background: 'linear-gradient(90deg, rgba(232,184,75,0.08), transparent)',
                                                pointerEvents: 'none',
                                            }} />
                                        )}
                                        <span style={{
                                            fontSize: '14px',
                                            flexShrink: 0,
                                            color: isActive ? 'var(--amber)' : 'var(--text-tertiary)',
                                            zIndex: 1,
                                            filter: isActive ? 'drop-shadow(0 0 6px rgba(232,184,75,0.5))' : 'none',
                                        }}>
                                            {item.icon}
                                        </span>
                                        {!collapsed && (
                                            <span style={{
                                                fontFamily: "'Quicksand', sans-serif",
                                                fontSize: '11px',
                                                fontWeight: isActive ? 600 : 500,
                                                letterSpacing: '0.08em',
                                                textTransform: 'uppercase',
                                                zIndex: 1,
                                                whiteSpace: 'nowrap',
                                            }}>
                                                {item.label}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                {/* Bottom data source badge */}
                <div style={{
                    padding: '12px 16px',
                    borderTop: '1px solid var(--glass-border)',
                    flexShrink: 0,
                }}>
                    {!collapsed && (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                        }}>
                            <span style={{
                                width: '6px', height: '6px', borderRadius: '50%',
                                background: '#22c55e',
                                boxShadow: '0 0 6px #22c55e',
                                animation: 'pulsingDot 2s infinite',
                                flexShrink: 0,
                                display: 'inline-block',
                            }} />
                            <span style={{
                                fontFamily: "'Quicksand', sans-serif",
                                fontSize: '9px',
                                letterSpacing: '0.18em',
                                textTransform: 'uppercase',
                                color: 'var(--text-tertiary)',
                            }}>
                                WeatherAPI · Live
                            </span>
                        </div>
                    )}
                    {collapsed && (
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <span style={{
                                width: '6px', height: '6px', borderRadius: '50%',
                                background: '#22c55e',
                                boxShadow: '0 0 6px #22c55e',
                                animation: 'pulsingDot 2s infinite',
                                display: 'inline-block',
                            }} />
                        </div>
                    )}
                </div>
            </aside>

            {/* Mobile Bottom Navigation */}
            <nav className="bottom-nav">
                {NAV_SECTIONS.flatMap(s => s.items).map(item => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '4px',
                                minWidth: '64px',
                                height: '100%',
                                color: isActive ? 'var(--amber)' : 'var(--text-tertiary)',
                                textDecoration: 'none',
                                minHeight: '44px', /* Touch target */
                            }}
                        >
                            <span style={{ fontSize: '20px', filter: isActive ? 'drop-shadow(0 0 6px rgba(232,184,75,0.5))' : 'none' }}>
                                {item.icon}
                            </span>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: isActive ? 600 : 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </nav>
        </>
    );
}
