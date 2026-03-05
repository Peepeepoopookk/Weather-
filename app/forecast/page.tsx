'use client';

import { useState, useEffect, useMemo } from 'react';
import PageShell from '@/components/layout/PageShell';
import {
    AreaChart, Area, BarChart, Bar,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { useCity } from '@/context/CityContext';
import { SkeletonCard } from '@/components/ui/Skeleton';

interface HourlyData { time: string; temp_c: number; precip_mm: number; wind_kph: number; }
interface ForecastDay {
    date: string;
    day: { maxtemp_c: number; mintemp_c: number; avgtemp_c: number; maxwind_kph: number; totalprecip_mm: number; avghumidity: number; condition: { text: string; icon: string; code: number }; uv: number; };
    hour: HourlyData[];
}
interface WeatherDataExtended {
    location: { name: string; country: string; localtime: string };
    current: { temp_c: number; condition: { text: string; code: number } };
    forecast: { forecastday: ForecastDay[] };
}

function CustomTooltip({ active, payload, label, unit = '°C' }: any) {
    if (!active || !payload?.length) return null;
    return (
        <div style={{
            background: 'rgba(5,8,16,0.97)', backdropFilter: 'blur(20px)',
            border: '1px solid var(--glass-border)', borderRadius: '12px',
            padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: '11px',
        }}>
            <p style={{ color: 'var(--text-tertiary)', letterSpacing: '0.1em', marginBottom: '4px' }}>{label}</p>
            <p style={{ fontWeight: 500, color: payload[0].color ?? 'var(--amber)' }}>{payload[0].value}{unit}</p>
        </div>
    );
}

const getIcon = (text: string) => text.includes('Rain') ? '🌧️' : text.includes('Cloud') ? '☁️' : text.includes('Snow') ? '❄️' : '☀️';

export default function ForecastPage() {
    const { city } = useCity();
    const [data, setData] = useState<WeatherDataExtended | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchForecast() {
            try {
                setLoading(true);
                const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
                if (!res.ok) throw new Error('Failed to fetch forecast');
                setData(await res.json());
            } catch (err: any) { setError(err.message); }
            finally { setLoading(false); }
        }
        fetchForecast();
    }, [city]);

    const hourlyChartData = useMemo(() => {
        if (!data) return [];
        return data.forecast.forecastday[0].hour.map((h: any) => ({
            time: h.time.split(' ')[1],
            temp: h.temp_c, precip: h.precip_mm, wind: h.wind_kph,
        }));
    }, [data]);

    if (loading) return (
        <PageShell>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                <SkeletonCard height="300px" /><SkeletonCard height="300px" /><SkeletonCard height="300px" />
            </div>
        </PageShell>
    );

    if (error || !data) return (
        <PageShell>
            <div style={{ textAlign: 'center', padding: '80px 20px', fontFamily: 'var(--font-mono)', color: 'var(--rose)', fontSize: '13px', letterSpacing: '0.1em' }}>
                {error ?? 'No data available'}
            </div>
        </PageShell>
    );

    const chartCard = (title: string, children: React.ReactNode, delay: string) => (
        <div className="animate-fade-up-2" style={{
            position: 'relative', overflow: 'hidden',
            background: 'var(--glass-base)', backdropFilter: 'blur(32px)', WebkitBackdropFilter: 'blur(32px)',
            border: '1px solid var(--glass-border)', borderRadius: '20px', padding: '24px',
            animation: `fadeUp 500ms var(--ease-premium) ${delay} both`,
        }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)' }} />
            <p style={{ fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: 600, fontStyle: 'italic', color: 'var(--text-secondary)', marginBottom: '20px' }}>{title}</p>
            {children}
        </div>
    );

    return (
        <PageShell>
            {/* Header */}
            <div className="animate-fade-up-1" style={{ marginBottom: '32px' }}>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 700, fontStyle: 'italic', color: 'var(--text-primary)', marginBottom: '6px', lineHeight: 1.1 }}>
                    Forecast: {data.location.name}
                </h1>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '0.15em', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                    {new Date(data.location.localtime).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
            </div>

            {/* Hourly charts */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '20px', marginBottom: '28px' }}>
                {chartCard('🌡️  Hourly Temperature', (
                    <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={hourlyChartData}>
                            <defs>
                                <linearGradient id="gradTemp" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#e8b84b" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#e8b84b" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="time" interval={3} tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.25)', fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} />
                            <YAxis hide domain={['auto', 'auto']} />
                            <Tooltip content={<CustomTooltip />} />
                            <Area type="monotone" dataKey="temp" stroke="#e8b84b" strokeWidth={2} fillOpacity={1} fill="url(#gradTemp)" />
                        </AreaChart>
                    </ResponsiveContainer>
                ), '0.1s')}

                {chartCard('🌧️  Precipitation Flow', (
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={hourlyChartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="time" interval={3} tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.25)', fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip unit="mm" />} />
                            <Bar dataKey="precip" fill="#a8d8f0" radius={[4, 4, 0, 0]} fillOpacity={0.7} />
                        </BarChart>
                    </ResponsiveContainer>
                ), '0.18s')}

                {chartCard('💨  Wind Dynamics', (
                    <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={hourlyChartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="time" interval={3} tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.25)', fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip unit=" km/h" />} />
                            <Area type="stepBefore" dataKey="wind" stroke="#7db89a" fill="#7db89a" fillOpacity={0.12} strokeWidth={2} />
                        </AreaChart>
                    </ResponsiveContainer>
                ), '0.26s')}
            </div>

            {/* 7-Day grid */}
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--text-tertiary)', marginBottom: '14px' }}>
                7-Day Detailed Outlook
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
                {data.forecast.forecastday.map((day, i) => (
                    <div key={day.date} style={{
                        position: 'relative', overflow: 'hidden',
                        background: 'var(--glass-base)', border: '1px solid var(--glass-border)',
                        borderRadius: '18px', padding: '20px',
                        animation: `fadeUp 500ms var(--ease-premium) ${0.3 + i * 0.07}s both`,
                        transition: 'all 0.4s var(--ease-premium)',
                    }}>
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                            <div>
                                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--amber)', fontWeight: 500 }}>
                                    {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                </p>
                                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-tertiary)', marginTop: '2px', letterSpacing: '0.06em' }}>{day.day.condition.text}</p>
                            </div>
                            <span style={{ fontSize: '24px' }}>{getIcon(day.day.condition.text)}</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            {[
                                { label: 'High / Low', value: `${Math.round(day.day.maxtemp_c)}° / ${Math.round(day.day.mintemp_c)}°` },
                                { label: 'UV Index', value: String(day.day.uv) },
                                { label: 'Precip', value: `${day.day.totalprecip_mm}mm` },
                                { label: 'Wind Max', value: `${Math.round(day.day.maxwind_kph)} km/h` },
                            ].map(m => (
                                <div key={m.label}>
                                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-tertiary)', marginBottom: '3px' }}>{m.label}</p>
                                    <p style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>{m.value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </PageShell>
    );
}
