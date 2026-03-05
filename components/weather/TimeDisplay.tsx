'use client';

import React, { useState, useEffect } from 'react';

interface TimeDisplayProps {
    tzId: string;
}

export function TimeDisplay({ tzId }: TimeDisplayProps) {
    const [time, setTime] = useState<string>('');

    useEffect(() => {
        const updateTime = () => {
            try {
                const now = new Date();
                const formatter = new Intl.DateTimeFormat('en-US', {
                    timeZone: tzId,
                    hour: 'numeric',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true,
                });
                setTime(formatter.format(now));
            } catch (e) {
                // Fallback for invalid timezones
                setTime('');
            }
        };

        updateTime();
        const intervalId = setInterval(updateTime, 1000);

        return () => clearInterval(intervalId);
    }, [tzId]);

    // Render a placeholder with 0 opacity to prevent layout shifts during hydration
    if (!time) {
        return (
            <span style={{ opacity: 0, fontFamily: 'var(--font-mono, monospace)' }}>
                00:00:00 AM
            </span>
        );
    }

    return (
        <span style={{ fontFamily: 'var(--font-mono, monospace)' }}>
            {time}
        </span>
    );
}
