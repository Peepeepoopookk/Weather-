import React, { useState } from 'react';

export interface CityWeather {
    city: string;
    name: string;
    country: string;
    temp_c: number;
    feelslike_c: number;
    condition: string;
    icon: string;
    humidity: number;
    wind_kph: number;
    wind_dir: string;
    uv: number;
    pressure_mb: number;
    vis_km: number;
    last_updated: string;
    is_day: number;
    error: string | null;
}

function getConditionTheme(condition: string, isDay: number): { accent: string; glow: string; bg: string; emoji: string } {
    const c = condition.toLowerCase();
    if (c.includes('thunder') || c.includes('storm'))
        return { accent: '#facc15', glow: 'rgba(250,204,21,0.2)', bg: 'rgba(250,204,21,0.06)', emoji: '⛈️' };
    if (c.includes('snow') || c.includes('blizzard') || c.includes('ice') || c.includes('sleet'))
        return { accent: '#a5f3fc', glow: 'rgba(165,243,252,0.2)', bg: 'rgba(165,243,252,0.06)', emoji: '❄️' };
    if (c.includes('rain') || c.includes('drizzle') || c.includes('shower'))
        return { accent: '#60a5fa', glow: 'rgba(96,165,250,0.2)', bg: 'rgba(96,165,250,0.06)', emoji: '🌧️' };
    if (c.includes('fog') || c.includes('mist') || c.includes('haze'))
        return { accent: '#94a3b8', glow: 'rgba(148,163,184,0.2)', bg: 'rgba(148,163,184,0.06)', emoji: '🌫️' };
    if (c.includes('cloud') || c.includes('overcast'))
        return { accent: '#cbd5e1', glow: 'rgba(203,213,225,0.2)', bg: 'rgba(203,213,225,0.06)', emoji: '☁️' };
    if (c.includes('wind') || c.includes('gale'))
        return { accent: '#818cf8', glow: 'rgba(129,140,248,0.2)', bg: 'rgba(129,140,248,0.06)', emoji: '💨' };
    if (isDay)
        return { accent: '#fbbf24', glow: 'rgba(251,191,36,0.25)', bg: 'rgba(251,191,36,0.07)', emoji: '☀️' };
    return { accent: '#818cf8', glow: 'rgba(129,140,248,0.2)', bg: 'rgba(129,140,248,0.06)', emoji: '🌙' };
}

function fmtTime(iso: string): string {
    try { return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
    catch { return iso; }
}

export function StatRow({ icon, label, value, accent }: { icon: string; label: string; value: string; accent: string }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '13px' }}>{icon}</span>
            <div>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', letterSpacing: '0.2em', color: 'var(--text-tertiary)', margin: 0, textTransform: 'uppercase' }}>{label}</p>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 500, color: accent, margin: 0 }}>{value}</p>
            </div>
        </div>
    );
}

export function LiveFeedSkeleton() {
    return (
        <div style={{
            borderRadius: '20px', border: '1px solid rgba(255,255,255,0.07)',
            background: 'rgba(255,255,255,0.03)', overflow: 'hidden', minHeight: '280px',
            animation: 'sk-fade 1.4s ease infinite',
        }} />
    );
}

export function LiveFeedCard({ data, index, onRemove }: { data: CityWeather; index: number; onRemove: (city: string) => void }) {
    const [hovered, setHovered] = useState(false);
    const theme = getConditionTheme(data.condition, data.is_day);

    if (data.error) {
        return (
            <div style={{
                borderRadius: '20px', border: '1px solid rgba(239,68,68,0.2)',
                background: 'rgba(239,68,68,0.05)', backdropFilter: 'blur(16px)',
                padding: '24px', display: 'flex', flexDirection: 'column',
                gap: '8px', alignItems: 'center', justifyContent: 'center', minHeight: '200px',
                animation: `cardIn 0.5s ease ${index * 80}ms both`,
            }}>
                <span style={{ fontSize: '32px' }}>⚠️</span>
                <p style={{ fontWeight: 700, color: '#f87171', margin: 0 }}>{data.city}</p>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', margin: 0 }}>{data.error}</p>
            </div>
        );
    }

    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                borderRadius: '22px',
                border: `1px solid ${hovered ? `${theme.accent}55` : `${theme.accent}22`}`,
                background: hovered
                    ? `linear-gradient(135deg, rgba(10,14,26,0.82) 0%, ${theme.bg} 100%)`
                    : 'rgba(10,14,26,0.72)',
                backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
                boxShadow: hovered
                    ? `0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px ${theme.accent}33, 0 0 40px ${theme.glow}`
                    : `0 8px 32px rgba(0,0,0,0.35), 0 0 0 1px ${theme.accent}11`,
                padding: '24px', transition: 'all 0.3s ease',
                transform: hovered ? 'translateY(-4px) scale(1.01)' : 'none',
                cursor: 'default',
                animation: `cardIn 0.5s ease ${index * 80}ms both`,
                display: 'flex', flexDirection: 'column', gap: '0',
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                <div>
                    <p style={{ fontFamily: 'var(--font-display)', fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 2px' }}>{data.name}</p>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-tertiary)', margin: 0 }}>{data.country}</p>
                </div>
                <span style={{
                    fontSize: '42px', lineHeight: 1, filter: `drop-shadow(0 0 12px ${theme.accent})`,
                    transition: 'transform 0.3s ease', transform: hovered ? 'scale(1.15) rotate(-5deg)' : 'scale(1)',
                }}>{theme.emoji}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', marginBottom: '6px' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '44px', fontWeight: 700, lineHeight: 1, color: 'var(--amber)', textShadow: `0 0 30px rgba(232,184,75,0.25)` }}>
                    {Math.round(data.temp_c)}°
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)', fontSize: '12px', paddingBottom: '8px', letterSpacing: '0.06em' }}>C</span>
            </div>

            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--text-tertiary)', margin: '0 0 14px' }}>{data.condition}</p>
            <div style={{ height: '1px', background: `linear-gradient(90deg, ${theme.accent}33, transparent)`, marginBottom: '16px' }} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                <StatRow icon="💧" label="Humidity" value={`${data.humidity}%`} accent={theme.accent} />
                <StatRow icon="💨" label="Wind" value={`${data.wind_kph} km/h`} accent={theme.accent} />
                <StatRow icon="🌡️" label="Feels like" value={`${Math.round(data.feelslike_c)}°C`} accent={theme.accent} />
                <StatRow icon="☀️" label="UV Index" value={`${data.uv}`} accent={theme.accent} />
                <StatRow icon="🔭" label="Visibility" value={`${data.vis_km} km`} accent={theme.accent} />
                <StatRow icon="🧭" label="Wind dir" value={data.wind_dir} accent={theme.accent} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.28)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', display: 'inline-block', boxShadow: '0 0 6px #22c55e' }} />
                    Updated {fmtTime(data.last_updated)}
                </div>
                <button
                    onClick={(e) => { e.stopPropagation(); onRemove(data.city); }}
                    style={{
                        background: 'transparent', border: 'none', color: 'rgba(239,68,68,0.7)',
                        fontSize: '10px', fontFamily: 'var(--font-mono)', cursor: 'pointer',
                        textTransform: 'uppercase', letterSpacing: '0.1em',
                        opacity: hovered ? 1 : 0, transition: 'all 0.2s', padding: 0
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = '#f87171'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(239,68,68,0.7)'}
                >
                    ❌ Remove
                </button>
            </div>
        </div>
    );
}
