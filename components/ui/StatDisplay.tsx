export type StatSize = 'xl' | 'md';

interface StatDisplayProps {
    value: string | number;
    unit?: string;
    label?: string;
    size?: StatSize;
    accentColor?: string;
    animate?: boolean;
}

export default function StatDisplay({
    value,
    unit,
    label,
    size = 'md',
    accentColor,
    animate = true,
}: StatDisplayProps) {
    const monoClass = size === 'xl' ? 'text-mono-xl' : 'text-mono-md';

    return (
        <div
            style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}
            className={animate ? 'animate-count-up' : undefined}
        >
            {/* Value row */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-1)' }}>
                <span
                    className={monoClass}
                    style={{ color: accentColor ?? 'var(--text-primary)' }}
                >
                    {value}
                </span>
                {unit && (
                    <span
                        style={{
                            fontFamily: 'var(--font-jetbrains-mono, monospace)',
                            fontSize: size === 'xl' ? '20px' : '14px',
                            fontWeight: 400,
                            color: 'var(--text-muted)',
                        }}
                    >
                        {unit}
                    </span>
                )}
            </div>

            {/* Label */}
            {label && (
                <span className="text-caption" style={{ color: 'var(--text-secondary)' }}>
                    {label}
                </span>
            )}
        </div>
    );
}
