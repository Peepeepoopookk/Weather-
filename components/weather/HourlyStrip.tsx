import React from 'react';
import { getIcon } from '@/utils/weatherIcons';

interface HourlyStripProps {
    hours: Array<{ time: string; temp_c: number; condition: { text: string; code: number } }>;
}

export function HourlyStrip({ hours }: HourlyStripProps) {
    return (
        <div style={{
            display: 'flex', gap: '6px',
            overflowX: 'auto', paddingBottom: '8px',
            scrollbarWidth: 'thin',
        }}>
            {hours.filter((_, i) => i % 3 === 0).map((h, i) => {
                const label = h.time.split(' ')[1] ?? h.time;
                const icon = getIcon(h.condition.code);
                return (
                    <div key={i} style={{
                        minWidth: '68px', display: 'flex', flexDirection: 'column',
                        alignItems: 'center', gap: '6px', padding: '10px 8px',
                        borderRadius: '12px',
                        background: 'var(--glass-base)',
                        border: '1px solid transparent',
                        transition: 'all 0.25s var(--ease-premium)',
                        cursor: 'default',
                        flexShrink: 0,
                    }}
                        onMouseEnter={e => {
                            const el = e.currentTarget as HTMLDivElement;
                            el.style.background = 'var(--amber-glow)';
                            el.style.border = '1px solid rgba(232,184,75,0.25)';
                        }}
                        onMouseLeave={e => {
                            const el = e.currentTarget as HTMLDivElement;
                            el.style.background = 'var(--glass-base)';
                            el.style.border = '1px solid transparent';
                        }}
                    >
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.15em', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>{label}</span>
                        <span style={{ fontSize: '18px' }}>{icon}</span>
                        <span style={{ fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>{Math.round(h.temp_c)}°</span>
                    </div>
                );
            })}
        </div>
    );
}
