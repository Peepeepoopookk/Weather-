'use client';

import { useEffect, useRef } from 'react';

export type WeatherCondition = 'clear' | 'night' | 'cloudy' | 'rain' | 'storm' | 'snow';

const WEATHER_CLASSES: WeatherCondition[] = [
    'clear', 'night', 'cloudy', 'rain', 'storm', 'snow',
];

interface WeatherBackgroundProps {
    condition?: WeatherCondition;
}

/* Rain / storm streaks rendered as an SVG overlay */
function RainOverlay() {
    const streaks = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 3,
        duration: 0.6 + Math.random() * 0.6,
        opacity: 0.08 + Math.random() * 0.12,
    }));

    return (
        <svg
            style={{
                position: 'fixed',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: -1,
            }}
            aria-hidden
        >
            {streaks.map((s) => (
                <line
                    key={s.id}
                    x1={`${s.x}%`}
                    y1="-5%"
                    x2={`${s.x + 2}%`}
                    y2="10%"
                    stroke="rgba(96,165,250,0.4)"
                    strokeWidth="1"
                    style={{
                        animation: `particleDrift ${s.duration}s ${s.delay}s linear infinite`,
                        opacity: s.opacity,
                    }}
                />
            ))}
        </svg>
    );
}

/* Floating snow / particle dots */
function ParticleOverlay({ color }: { color: string }) {
    const dots = Array.from({ length: 24 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        size: 2 + Math.random() * 3,
        delay: Math.random() * 8,
        duration: 4 + Math.random() * 5,
        opacity: 0.1 + Math.random() * 0.2,
    }));

    return (
        <div
            style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: -1 }}
            aria-hidden
        >
            {dots.map((d) => (
                <div
                    key={d.id}
                    style={{
                        position: 'absolute',
                        top: '-10px',
                        left: `${d.x}%`,
                        width: d.size,
                        height: d.size,
                        borderRadius: '50%',
                        background: color,
                        opacity: d.opacity,
                        animation: `particleDrift ${d.duration}s ${d.delay}s linear infinite`,
                    }}
                />
            ))}
        </div>
    );
}

/* Storm lightning flash */
function StormOverlay() {
    return (
        <div
            aria-hidden
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(255,255,255,0.15)',
                pointerEvents: 'none',
                zIndex: -1,
                animation: 'stormFlash 8s 2s ease-in-out infinite',
            }}
        />
    );
}

/* Sun glow for clear day */
function SunGlow() {
    return (
        <div
            aria-hidden
            style={{
                position: 'fixed',
                top: '-80px',
                right: '10%',
                width: '320px',
                height: '320px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(251,191,36,0.15) 0%, transparent 70%)',
                pointerEvents: 'none',
                zIndex: -1,
                animation: 'weatherPulse 4s ease-in-out infinite',
            }}
        />
    );
}

export default function WeatherBackground({
    condition = 'clear',
}: WeatherBackgroundProps) {
    const prevConditionRef = useRef<WeatherCondition | null>(null);

    useEffect(() => {
        const html = document.documentElement;

        // Remove all weather classes before applying new one
        WEATHER_CLASSES.forEach((c) => html.classList.remove(`weather-${c}`));
        html.classList.add(`weather-${condition}`);
        prevConditionRef.current = condition;

        return () => {
            html.classList.remove(`weather-${condition}`);
        };
    }, [condition]);

    return (
        <>
            {condition === 'clear' && <SunGlow />}
            {condition === 'rain' && <RainOverlay />}
            {condition === 'storm' && (
                <>
                    <RainOverlay />
                    <StormOverlay />
                </>
            )}
            {condition === 'snow' && <ParticleOverlay color="rgba(200,220,255,0.9)" />}
            {condition === 'night' && <ParticleOverlay color="rgba(255,255,255,0.8)" />}
        </>
    );
}
