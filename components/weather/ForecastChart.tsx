'use client';

import React from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

export interface ForecastDay {
    date: string;
    maxtemp_c: number;
    mintemp_c: number;
    avgtemp_c: number;
    condition: string;
}

interface ForecastChartProps {
    data: ForecastDay[];
}

interface CustomTooltipProps {
    active?: boolean;
    payload?: Array<{ value: number; name: string; color: string }>;
    label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
    if (!active || !payload?.length) return null;

    const date = label
        ? new Date(label).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
        })
        : label;

    return (
        <div
            style={{
                background: '#0F172A',
                backdropFilter: 'var(--blur-card)',
                WebkitBackdropFilter: 'var(--blur-card)',
                border: '1px solid #1E293B',
                borderRadius: '8px',
                padding: 'var(--space-3) var(--space-4)',
                fontSize: '13px',
                color: '#E2E8F0',
                boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
            }}
        >
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-2)', fontWeight: 500 }}>
                {date}
            </p>
            {payload.map((entry) => (
                <p
                    key={entry.name}
                    style={{
                        color: entry.color,
                        fontFamily: 'var(--font-mono, monospace)',
                        fontWeight: 600,
                    }}
                >
                    {entry.name === 'maxtemp_c' ? 'Max: ' : entry.name === 'mintemp_c' ? 'Min: ' : 'Avg: '}{' '}
                    {Math.round(entry.value)}°C
                </p>
            ))}
        </div>
    );
}

export const ForecastChart = React.memo(function ForecastChart({ data }: ForecastChartProps) {
    return (
        <ResponsiveContainer width="100%" height={220}>
            <AreaChart
                data={data}
                margin={{ top: 10, right: 8, left: -20, bottom: 0 }}
            >
                <defs>
                    <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.9} />
                        <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.1} />
                    </linearGradient>
                </defs>

                <CartesianGrid
                    strokeDasharray="4 4"
                    stroke="#334155"
                    vertical={false}
                />

                <XAxis
                    dataKey="date"
                    stroke="#94A3B8"
                    tick={{ fill: '#E2E8F0', fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) =>
                        new Date(val).toLocaleDateString('en-US', { weekday: 'short' })
                    }
                />

                <YAxis
                    stroke="#94A3B8"
                    tick={{ fill: '#E2E8F0', fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `${val}°`}
                    domain={['auto', 'auto']}
                />

                <Tooltip content={<CustomTooltip />} />

                <Area
                    type="monotone"
                    dataKey="avgtemp_c"
                    name="avgtemp_c"
                    stroke="#38BDF8"
                    strokeWidth={3}
                    fill="url(#tempGradient)"
                    dot={{ r: 4, fill: '#38BDF8', strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: '#38BDF8', stroke: '#0F172A', strokeWidth: 2 }}
                    style={{ filter: 'drop-shadow(0px 0px 6px rgba(56,189,248,0.6))' }}
                    isAnimationActive={true}
                    animationDuration={800}
                    animationEasing="ease-out"
                />
            </AreaChart>
        </ResponsiveContainer>
    );
});
