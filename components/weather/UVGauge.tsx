import React from 'react';

export function UVGauge({ value }: { value: number }) {
    const clamp = Math.min(Math.max(value, 0), 11);
    const angle = (clamp / 11) * 180; // 0-180 sweep
    const R = 54, CX = 70, CY = 70;
    const toXY = (deg: number) => {
        const rad = ((180 - deg) * Math.PI) / 180;
        return { x: CX + R * Math.cos(rad), y: CY - R * Math.sin(rad) };
    };
    const needlePt = toXY(angle);
    const segments = [
        { label: 'Low', color: '#7db89a', range: [0, 3] },
        { label: 'Mod', color: '#e8b84b', range: [3, 6] },
        { label: 'High', color: '#e87d6a', range: [6, 8] },
        { label: 'V.High', color: '#b89af5', range: [8, 11] },
    ];
    const uvColor = value < 3 ? '#7db89a' : value < 6 ? '#e8b84b' : value < 8 ? '#e87d6a' : '#b89af5';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <svg width="140" height="80" viewBox="0 0 140 80">
                {segments.map(seg => {
                    const startDeg = (seg.range[0] / 11) * 180;
                    const endDeg = (seg.range[1] / 11) * 180;
                    const s = toXY(startDeg); const e = toXY(endDeg);
                    const largeArc = endDeg - startDeg > 90 ? 1 : 0;
                    return (
                        <path key={seg.label}
                            d={`M ${s.x} ${s.y} A ${R} ${R} 0 ${largeArc} 0 ${e.x} ${e.y}`}
                            fill="none" stroke={seg.color} strokeWidth="10"
                            strokeLinecap="round" opacity="0.7"
                        />
                    );
                })}
                {/* Needle */}
                <line x1={CX} y1={CY} x2={needlePt.x} y2={needlePt.y}
                    stroke={uvColor} strokeWidth="2" strokeLinecap="round"
                    style={{ filter: `drop-shadow(0 0 4px ${uvColor})` }} />
                <circle cx={CX} cy={CY} r="5" fill={uvColor} style={{ filter: `drop-shadow(0 0 6px ${uvColor})` }} />
                <circle cx={CX} cy={CY} r="2" fill="#050810" />
                {/* Center value */}
                <text x={CX} y={CY + 22} textAnchor="middle"
                    fill={uvColor} fontSize="22" fontFamily="'Playfair Display', serif" fontWeight="700">
                    {clamp}
                </text>
            </svg>
            {/* Legend */}
            <div style={{ display: 'flex', gap: '10px' }}>
                {segments.map(s => (
                    <span key={s.label} style={{
                        fontFamily: 'var(--font-mono)', fontSize: '8px',
                        letterSpacing: '0.15em', textTransform: 'uppercase',
                        color: s.color, opacity: 0.8,
                    }}>{s.label}</span>
                ))}
            </div>
        </div>
    );
}
