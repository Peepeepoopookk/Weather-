import React, { useState } from 'react';

// ── Types ────────────────────────────────────────────────────────────────────
export interface WeatherAlert {
    headline: string;
    msgtype: string;
    severity: string;
    urgency: string;
    areas: string;
    category: string;
    certainty: string;
    event: string;
    note: string;
    effective: string;
    expires: string;
    desc: string;
    instruction: string;
}

// ── Alert colour theme ────────────────────────────────────────────────────────
export function alertTheme(event: string): { accent: string; bg: string; icon: string; label: string } {
    const e = event.toLowerCase();
    if (e.includes('thunder') || e.includes('storm') || e.includes('lightning'))
        return { accent: '#facc15', bg: 'rgba(250,204,21,0.08)', icon: '⚡', label: 'Thunderstorm' };
    if (e.includes('cyclone') || e.includes('hurricane') || e.includes('typhoon'))
        return { accent: '#f87171', bg: 'rgba(248,113,113,0.08)', icon: '🌀', label: 'Cyclone' };
    if (e.includes('flood') || e.includes('rain'))
        return { accent: '#60a5fa', bg: 'rgba(96,165,250,0.08)', icon: '🌊', label: 'Flood' };
    if (e.includes('heat') || e.includes('hot'))
        return { accent: '#fb923c', bg: 'rgba(251,146,60,0.08)', icon: '🌡️', label: 'Heatwave' };
    if (e.includes('snow') || e.includes('blizzard') || e.includes('ice') || e.includes('frost'))
        return { accent: '#a5f3fc', bg: 'rgba(165,243,252,0.08)', icon: '❄️', label: 'Winter' };
    if (e.includes('fog') || e.includes('smog'))
        return { accent: '#d1d5db', bg: 'rgba(209,213,219,0.08)', icon: '🌫️', label: 'Fog' };
    if (e.includes('wind') || e.includes('gale'))
        return { accent: '#818cf8', bg: 'rgba(129,140,248,0.08)', icon: '💨', label: 'Wind' };
    return { accent: '#f97316', bg: 'rgba(249,115,22,0.08)', icon: '⚠️', label: 'Alert' };
}

export function fmtTime(iso: string): string {
    try { return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }); }
    catch { return iso; }
}

export function SeverityPill({ severity }: { severity: string }) {
    const map: Record<string, string> = {
        Extreme: '#ef4444', Severe: '#f97316', Moderate: '#facc15', Minor: '#a3e635',
    };
    const color = map[severity] ?? '#94a3b8';
    return (
        <span style={{
            fontSize: '10px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
            color, border: `1px solid ${color}55`, borderRadius: '6px', padding: '2px 7px',
        }}>
            {severity || 'Unknown'}
        </span>
    );
}

// ── Sub-components ───────────────────────────────────────────────────────────

export function AlertCountChip({ count }: { count: number }) {
    const isActive = count > 0;
    return (
        <span style={{
            background: isActive ? 'rgba(232,125,106,0.10)' : 'rgba(125,184,154,0.10)',
            border: `1px solid ${isActive ? 'rgba(232,125,106,0.30)' : 'rgba(125,184,154,0.30)'}`,
            borderRadius: '100px', padding: '5px 14px',
            fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase',
            fontWeight: 600, color: isActive ? 'var(--rose)' : 'var(--sage)',
            display: 'inline-flex', alignItems: 'center', gap: '7px',
        }}>
            <span style={{
                width: '6px', height: '6px', borderRadius: '50%',
                background: isActive ? 'var(--rose)' : 'var(--sage)',
                display: 'inline-block',
                boxShadow: isActive ? '0 0 6px var(--rose)' : '0 0 6px var(--sage)',
                animation: isActive ? 'pulsingDot 2s infinite' : 'none',
            }} />
            {count > 0 ? `${count} Active Alert${count !== 1 ? 's' : ''}` : 'No Active Alerts'}
        </span>
    );
}

export function AlertCard({ alert, index }: { alert: WeatherAlert; index: number }) {
    const [expanded, setExpanded] = useState(false);
    const theme = alertTheme(alert.event || alert.headline || '');

    return (
        <div style={{
            position: 'relative', overflow: 'hidden',
            background: 'var(--glass-base)',
            backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
            border: `1px solid ${theme.accent}28`,
            borderLeft: `3px solid ${theme.accent}`,
            borderRadius: '18px',
            padding: '20px 24px',
            animation: 'alertFadeIn 0.4s var(--ease-premium)',
            animationDelay: `${index * 60}ms`,
            animationFillMode: 'both',
        }}>
            {/* Top chrome line */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: `linear-gradient(90deg, transparent, ${theme.accent}40, transparent)` }} />

            {/* Top row */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '28px', lineHeight: 1, filter: `drop-shadow(0 0 8px ${theme.accent})` }}>{theme.icon}</span>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                                {alert.event || alert.headline || 'Weather Alert'}
                            </span>
                            <SeverityPill severity={alert.severity} />
                        </div>
                        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.1em', color: 'var(--text-tertiary)', marginTop: '3px', textTransform: 'uppercase' }}>
                            {alert.msgtype} · {alert.category}{alert.areas && ` · ${alert.areas}`}
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => setExpanded(v => !v)}
                    style={{
                        background: `${theme.accent}15`, border: `1px solid ${theme.accent}33`,
                        borderRadius: '100px', color: theme.accent,
                        fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.1em', textTransform: 'uppercase',
                        padding: '5px 14px', cursor: 'pointer', flexShrink: 0,
                        transition: 'all 0.2s var(--ease-premium)',
                    }}
                >
                    {expanded ? 'Less ↑' : 'Details ↓'}
                </button>
            </div>

            {/* Timing */}
            <div style={{ display: 'flex', gap: '20px', marginTop: '14px', flexWrap: 'wrap' }}>
                <TimeChip label="Effective" value={fmtTime(alert.effective)} accent={theme.accent} />
                <TimeChip label="Expires" value={fmtTime(alert.expires)} accent={theme.accent} />
                {alert.urgency && <TimeChip label="Urgency" value={alert.urgency} accent={theme.accent} />}
            </div>

            {alert.headline && (
                <p style={{ fontFamily: "'Nunito', sans-serif", fontStyle: 'italic', marginTop: '12px', fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
                    {alert.headline}
                </p>
            )}

            {expanded && (
                <div style={{ marginTop: '14px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '14px' }}>
                    {alert.desc && (
                        <div style={{ marginBottom: '12px' }}>
                            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 500, letterSpacing: '0.25em', textTransform: 'uppercase', color: theme.accent, margin: '0 0 6px' }}>Description</p>
                            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.7, background: `${theme.accent}08`, borderRadius: '10px', padding: '10px 14px', whiteSpace: 'pre-wrap' }}>{alert.desc}</p>
                        </div>
                    )}
                    {alert.instruction && (
                        <div>
                            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 500, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--sage)', margin: '0 0 6px' }}>Safety Instructions</p>
                            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.7, background: 'rgba(125,184,154,0.06)', border: '1px solid rgba(125,184,154,0.15)', borderRadius: '10px', padding: '10px 14px', whiteSpace: 'pre-wrap' }}>{alert.instruction}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export function TimeChip({ label, value, accent }: { label: string; value: string; accent: string }) {
    return (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.06em' }}>
            <span style={{ color: accent, fontWeight: 600, marginRight: '4px', textTransform: 'uppercase' }}>{label}:</span>
            <span style={{ color: 'var(--text-secondary)' }}>{value}</span>
        </div>
    );
}

export function NoAlertsCard({ city }: { city: string }) {
    return (
        <div style={{
            position: 'relative', overflow: 'hidden',
            background: 'rgba(125,184,154,0.04)',
            border: '1px solid rgba(125,184,154,0.20)',
            borderRadius: '24px', padding: '64px 32px', textAlign: 'center',
        }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(125,184,154,0.4), transparent)' }} />
            <div style={{ fontSize: '56px', marginBottom: '20px' }}>🌤️</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 12px' }}>
                No Active Alerts
            </h3>
            <p style={{ fontFamily: "'Nunito', sans-serif", fontStyle: 'italic', color: 'var(--text-secondary)', fontSize: '15px', maxWidth: '360px', margin: '0 auto 20px', lineHeight: 1.65 }}>
                Weather conditions are currently stable for <strong style={{ fontStyle: 'normal', color: 'var(--text-primary)' }}>{city}</strong>.
            </p>
            {/* Sage status badge */}
            <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                background: 'rgba(125,184,154,0.08)', border: '1px solid rgba(125,184,154,0.28)',
                borderRadius: '100px', padding: '6px 16px',
                fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.15em', textTransform: 'uppercase',
                color: 'var(--sage)',
            }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--sage)', display: 'inline-block', boxShadow: '0 0 6px var(--sage)', animation: 'pulsingDot 2s infinite' }} />
                All Clear
            </span>
        </div>
    );
}

export function ErrorCard({ message }: { message: string }) {
    return (
        <div style={{
            background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: '16px', padding: '28px 24px', display: 'flex', gap: '16px', alignItems: 'flex-start',
        }}>
            <span style={{ fontSize: '24px' }}>⚠️</span>
            <div>
                <p style={{ fontWeight: 700, color: '#f87171', margin: '0 0 4px' }}>Failed to load alerts</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: 0 }}>{message}</p>
            </div>
        </div>
    );
}

export function LoadingSkeleton() {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[1, 2, 3].map(i => (
                <div key={i} style={{
                    height: '120px', borderRadius: '16px',
                    background: 'linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%)',
                    backgroundSize: '200% 100%',
                    animation: 'skeleton-shimmer 1.5s infinite',
                    border: '1px solid rgba(255,255,255,0.06)',
                }} />
            ))}
            <style>{`@keyframes skeleton-shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
        </div>
    );
}
