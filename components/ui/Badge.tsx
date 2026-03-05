export type BadgeVariant = 'default' | 'hot' | 'warm' | 'cool' | 'cold' | 'rain' | 'wind';

interface BadgeProps {
    variant?: BadgeVariant;
    children: React.ReactNode;
    icon?: React.ReactNode;
    className?: string;
}

export default function Badge({ variant = 'default', children, icon, className = '' }: BadgeProps) {
    return (
        <span className={`badge badge-${variant} ${className}`}>
            {icon && <span aria-hidden style={{ display: 'flex' }}>{icon}</span>}
            {children}
        </span>
    );
}
