import React from 'react';

export type CardTier = 'data' | 'elevated' | 'inline' | 'interactive';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    tier?: CardTier;
    children?: React.ReactNode;
}

export default function Card({
    tier = 'data',
    children,
    className = '',
    style,
    ...rest
}: CardProps) {
    return (
        <div
            className={`card-${tier} ${className}`}
            style={style}
            {...rest}
        >
            {children}
        </div>
    );
}
