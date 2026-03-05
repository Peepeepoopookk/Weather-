interface SkeletonProps {
    width?: string | number;
    height?: string | number;
    className?: string;
    style?: React.CSSProperties;
}

export function Skeleton({ width = '100%', height = '16px', className = '', style }: SkeletonProps) {
    return (
        <div
            className={`skeleton ${className}`}
            style={{ width, height, ...style }}
            aria-hidden
        />
    );
}

/* Convenience: full card-shaped skeleton */
export function SkeletonCard({ height = '160px' }: { height?: string }) {
    return (
        <div
            style={{
                background: 'var(--glass-subtle)',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-6)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-4)',
                height,
                boxShadow: '0 4px 24px rgba(0, 0, 0, 0.1)',
            }}
            aria-busy="true"
            aria-hidden="true"
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Skeleton width="40px" height="40px" style={{ borderRadius: '50%' }} />
                <Skeleton width="40%" height="14px" />
            </div>
            <Skeleton width="70%" height="32px" style={{ marginTop: 'auto' }} />
            <Skeleton width="25%" height="12px" />
        </div>
    );
}
