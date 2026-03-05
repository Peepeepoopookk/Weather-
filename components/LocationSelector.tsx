'use client';

import { useState, useEffect } from 'react';
import { WEATHER } from '@/config/constants';

// ── City list ─────────────────────────────────────────────────────────────────
export const CITIES = [
    WEATHER.DEFAULT_CITY,
    'New York',
    'Tokyo',
    'Dubai',
    'Singapore',
    'Sydney',
    'Paris',
    'Berlin',
    'Mumbai',
    'Kochi',
];

const LS_KEY = 'selectedCity';

// ── Props ─────────────────────────────────────────────────────────────────────
interface LocationSelectorProps {
    onChange: (city: string) => void;
    /** Override the accent colour (default: #f97316 orange). */
    accent?: string;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function LocationSelector({ onChange, accent = '#f97316' }: LocationSelectorProps) {
    const [selected, setSelected] = useState<string>(WEATHER.DEFAULT_CITY);
    const [mounted, setMounted] = useState(false);

    // Hydration-safe localStorage read
    useEffect(() => {
        setMounted(true);
        try {
            const saved = localStorage.getItem(LS_KEY);
            if (saved && CITIES.includes(saved)) {
                setSelected(saved);
                onChange(saved);
            }
        } catch { /* SSR / private browsing */ }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleChange = (city: string) => {
        setSelected(city);
        onChange(city);
        try { localStorage.setItem(LS_KEY, city); } catch { /* noop */ }
    };

    if (!mounted) return null;

    return (
        <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
            {/* Globe icon */}
            <span style={{
                position: 'absolute',
                left: '12px',
                fontSize: '16px',
                pointerEvents: 'none',
                zIndex: 1,
                filter: `drop-shadow(0 0 6px ${accent}99)`,
            }}>
                🌍
            </span>

            {/* Styled select */}
            <select
                value={selected}
                onChange={e => handleChange(e.target.value)}
                aria-label="Select a city"
                style={{
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    background: 'rgba(255,255,255,0.06)',
                    backdropFilter: 'blur(14px)',
                    WebkitBackdropFilter: 'blur(14px)',
                    border: `1px solid ${accent}44`,
                    borderRadius: '12px',
                    color: 'var(--text-primary, #f1f5f9)',
                    fontSize: '14px',
                    fontWeight: 600,
                    padding: '9px 40px 9px 38px',
                    cursor: 'pointer',
                    outline: 'none',
                    minWidth: '170px',
                    boxShadow: `0 4px 20px rgba(0,0,0,0.3), inset 0 0 0 1px ${accent}22`,
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
                onMouseEnter={e => {
                    (e.currentTarget as HTMLSelectElement).style.borderColor = `${accent}88`;
                    (e.currentTarget as HTMLSelectElement).style.boxShadow = `0 4px 24px rgba(0,0,0,0.4), 0 0 0 2px ${accent}33`;
                }}
                onMouseLeave={e => {
                    (e.currentTarget as HTMLSelectElement).style.borderColor = `${accent}44`;
                    (e.currentTarget as HTMLSelectElement).style.boxShadow = `0 4px 20px rgba(0,0,0,0.3), inset 0 0 0 1px ${accent}22`;
                }}
                onFocus={e => {
                    (e.currentTarget as HTMLSelectElement).style.borderColor = accent;
                    (e.currentTarget as HTMLSelectElement).style.boxShadow = `0 0 0 3px ${accent}33`;
                }}
                onBlur={e => {
                    (e.currentTarget as HTMLSelectElement).style.borderColor = `${accent}44`;
                    (e.currentTarget as HTMLSelectElement).style.boxShadow = `0 4px 20px rgba(0,0,0,0.3), inset 0 0 0 1px ${accent}22`;
                }}
            >
                {CITIES.map(city => (
                    <option
                        key={city}
                        value={city}
                        style={{ background: '#0f172a', color: '#f1f5f9' }}
                    >
                        {city}
                    </option>
                ))}
            </select>

            {/* Custom chevron arrow */}
            <span style={{
                position: 'absolute',
                right: '12px',
                pointerEvents: 'none',
                color: accent,
                fontSize: '11px',
                fontWeight: 700,
                lineHeight: 1,
            }}>
                ▼
            </span>
        </div>
    );
}
