import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoaderProps extends React.HTMLAttributes<HTMLDivElement> {
    size?: number;
    text?: string;
    fullScreen?: boolean;
}

export function Loader({
    size = 24,
    text,
    fullScreen = false,
    className = '',
    ...props
}: LoaderProps) {
    const content = (
        <div
            className={`flex flex-col items-center justify-center gap-2 text-muted ${className}`}
            {...props}
        >
            <Loader2
                size={size}
                className="animate-spin text-accent-blue"
            />
            {text && <span className="text-sm font-medium">{text}</span>}
        </div>
    );

    if (fullScreen) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-base/80 backdrop-blur-sm">
                {content}
            </div>
        );
    }

    return content;
}
