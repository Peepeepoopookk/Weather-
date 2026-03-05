'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import PageShell from '@/components/layout/PageShell';
import LocationAutocomplete, { LocationResult } from '@/components/LocationAutocomplete';
import {
    LineChart, Line, BarChart, Bar, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
    ReferenceLine,
} from 'recharts';
import { WEATHER } from '@/config/constants';
import { useWeather } from '@/hooks/useWeather';

// ── Types ─────────────────────────────────────────────────────────────────────
interface DayData {
    date: string;
    maxtemp_c: number;
    mintemp_c: number;
    avgtemp_c: number;
    maxwind_kph: number;
    avghumidity: number;
    totalprecip_mm: number;
    daily_chance_rain: number;
    daily_chance_snow: number;
    uv: number;
    condition: string;
}

interface AnalyticsData {
    location: { name: string; country: string; region: string };
    current: { temp_c: number; humidity: number; wind_kph: number };
    days: DayData[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const shortDate = (d: string) =>
    new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const sign = (n: number) => (n > 0 ? `+${n.toFixed(1)}` : n.toFixed(1));

function insight(label: string, unit: string, first: number, last: number, emoji: string): string {
    const diff = last - first;
    if (Math.abs(diff) < 0.5) return `${emoji} ${label} stays stable around ${first.toFixed(1)}${unit} all week.`;
    return `${emoji} ${label} ${diff > 0 ? 'rises' : 'drops'} by ${Math.abs(diff).toFixed(1)}${unit} (${sign(diff)}${unit}) from ${first.toFixed(1)}${unit} to ${last.toFixed(1)}${unit}.`;
}

// ── Custom tooltip ────────────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label }: any) {
    if (!active || !payload?.length) return null;
    return (
        <div style={{
            background: 'rgba(10,14,26,0.92)', backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px',
            padding: '10px 14px', boxShadow: '0 8px 28px rgba(0,0,0,0.4)',
        }}>
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', marginBottom: '6px' }}>{label}</p>
            {payload.map((p: any) => (
                <p key={p.dataKey} style={{ fontSize: '13px', color: p.color, margin: '2px 0', fontWeight: 600 }}>
                    {p.name}: {p.value}{p.unit ?? ''}
                </p>
            ))}
        </div>
    );
}

// ── Chart card wrapper ────────────────────────────────────────────────────────
function ChartCard({
    title, subtitle, icon, accent, children,
}: { title: string; subtitle: string; icon: string; accent: string; children: React.ReactNode }) {
    return (
        <div style={{
            background: 'rgba(10,14,26,0.65)', backdropFilter: 'blur(20px)',
            border: `1px solid ${accent}22`, borderTop: `2px solid ${accent}`,
            borderRadius: '18px', padding: '22px 20px 16px',
            boxShadow: `0 12px 40px rgba(0,0,0,0.35), inset 0 0 0 1px ${accent}08`,
        }}>
            <div style={{ marginBottom: '16px' }}>
                <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: accent, margin: '0 0 3px' }}>
                    {icon} {title}
                </p>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', margin: 0 }}>{subtitle}</p>
            </div>
            {children}
        </div>
    );
}

// ── Stat chip ─────────────────────────────────────────────────────────────────
function StatChip({ label, value, accent }: { label: string; value: string; accent: string }) {
    return (
        <div style={{
            background: `${accent}12`, border: `1px solid ${accent}33`,
            borderRadius: '10px', padding: '10px 16px', textAlign: 'center', minWidth: '90px',
        }}>
            <p style={{ fontSize: '18px', fontWeight: 800, color: accent, margin: 0 }}>{value}</p>
            <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', margin: '3px 0 0', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{label}</p>
        </div>
    );
}

// ── Insight strip ─────────────────────────────────────────────────────────────
function InsightStrip({ text, accent }: { text: string; accent: string }) {
    return (
        <p style={{
            fontSize: '12px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.5,
            background: `${accent}0a`, border: `1px solid ${accent}1a`,
            borderRadius: '8px', padding: '8px 12px', margin: '12px 0 0',
        }}>{text}</p>
    );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function Skeleton({ h = 260 }: { h?: number }) {
    return (
        <div style={{
            height: h, borderRadius: '18px',
            background: 'linear-gradient(90deg,rgba(255,255,255,0.04) 25%,rgba(255,255,255,0.09) 50%,rgba(255,255,255,0.04) 75%)',
            backgroundSize: '200% 100%', animation: 'sk 1.4s infinite', border: '1px solid rgba(255,255,255,0.06)',
        }}>
            <style>{`@keyframes sk{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
        </div>
    );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AnalyticsPage() {
    const [city, setCity] = useState<string>(WEATHER.DEFAULT_CITY);

    const { data, loading, error, refetch } = useWeather<AnalyticsData>({
        city,
        endpoint: 'analytics'
    });

    useEffect(() => {
        const interval = setInterval(refetch, 30 * 60 * 1000);
        return () => clearInterval(interval);
    }, [refetch]);

    const handleCityChange = (loc: LocationResult) => {
        setCity(loc.name);
    };

    // Derived chart data
    const chartDays = (data?.days ?? []).map(d => ({
        ...d,
        label: shortDate(d.date),
    }));

    const days = data?.days ?? [];
    const first = days[0], last = days[days.length - 1];

    return (
        <PageShell>
            {/* ── Header ───────────────────────────────────────────────── */}
            <div className="animate-fade-up-1" style={{ marginBottom: '28px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 3.5vw, 40px)', fontWeight: 700, fontStyle: 'italic', color: 'var(--text-primary)', margin: '0 0 6px', lineHeight: 1.1 }}>
                            Weather Analytics
                        </h1>
                        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
                            {data?.location ? `${data.location.name}, ${data.location.country}` : '7-day forecast breakdown'}
                        </p>
                    </div>

                    {/* Location autocomplete */}
                    <div style={{ width: '260px' }}>
                        <LocationAutocomplete
                            onSelect={handleCityChange}
                            placeholder="Search city…"
                            accent="#818cf8"
                            initialValue={city}
                        />
                    </div>
                </div>

                {/* Summary stats */}
                {!loading && data && first && last && (
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '18px' }}>
                        <StatChip label="High" value={`${Math.max(...days.map(d => d.maxtemp_c)).toFixed(0)}°C`} accent="#f97316" />
                        <StatChip label="Low" value={`${Math.min(...days.map(d => d.mintemp_c)).toFixed(0)}°C`} accent="#60a5fa" />
                        <StatChip label="Max Wind" value={`${Math.max(...days.map(d => d.maxwind_kph)).toFixed(0)} km/h`} accent="#818cf8" />
                        <StatChip label="Avg Humid" value={`${Math.round(days.reduce((s, d) => s + d.avghumidity, 0) / days.length)}%`} accent="#34d399" />
                        <StatChip label="Rain Days" value={`${days.filter(d => d.daily_chance_rain > 50).length}/7`} accent="#38bdf8" />
                        <StatChip label="Max UV" value={`${Math.max(...days.map(d => d.uv)).toFixed(0)}`} accent="#fbbf24" />
                    </div>
                )}
            </div>

            {/* ── Charts grid ─────────────────────────────────────────── */}
            {error && (
                <div style={{
                    background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
                    borderRadius: '14px', padding: '20px 24px', color: '#f87171', marginBottom: '24px'
                }}>
                    ⚠️ {error}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(480px,1fr))', gap: '20px' }}>

                {/* 1 – Temperature */}
                {loading ? <Skeleton h={300} /> : (
                    <ChartCard title="Temperature Trend" subtitle="Max · Avg · Min (°C)" icon="🌡️" accent="#f97316">
                        <ResponsiveContainer width="100%" height={220}>
                            <LineChart data={chartDays} margin={{ top: 12, right: 8, bottom: 0, left: -10 }}>
                                <defs>
                                    <linearGradient id="gTemp" x1="0" y1="0" x2="1" y2="0">
                                        <stop offset="0%" stopColor="#fb923c" />
                                        <stop offset="100%" stopColor="#f43f5e" />
                                    </linearGradient>
                                    <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.9} />
                                        <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.2} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid stroke="#334155" strokeDasharray="4 4" />
                                <XAxis dataKey="label" stroke="#94A3B8" tick={{ fontSize: 11, fill: '#CBD5F5' }} axisLine={false} tickLine={false} />
                                <YAxis stroke="#94A3B8" tick={{ fontSize: 11, fill: '#CBD5F5' }} axisLine={false} tickLine={false} unit="°" />
                                <Tooltip contentStyle={{ backgroundColor: "#0F172A", border: "1px solid #1E293B", borderRadius: "8px", color: "#E2E8F0" }} />
                                <Legend wrapperStyle={{ fontSize: '11px', color: '#CBD5F5' }} />
                                <Line type="monotone" dataKey="maxtemp_c" name="Max" stroke="#f97316" strokeWidth={2.5} dot={{ r: 3, fill: '#f97316' }} unit="°C" />
                                <Line type="monotone" dataKey="avgtemp_c" name="Avg" stroke="#38BDF8" strokeWidth={3} dot={{ r: 4, fill: '#38BDF8' }} activeDot={{ r: 6 }} style={{ filter: 'drop-shadow(0px 0px 6px rgba(56,189,248,0.6))' }} unit="°C" />
                                <Line type="monotone" dataKey="mintemp_c" name="Min" stroke="#60a5fa" strokeWidth={2} dot={{ r: 3, fill: '#60a5fa' }} unit="°C" />
                            </LineChart>
                        </ResponsiveContainer>
                        {first && last && <InsightStrip text={insight('Temperature', '°C', first.avgtemp_c, last.avgtemp_c, '🌡️')} accent="#f97316" />}
                    </ChartCard>
                )}

                {/* 2 – Humidity */}
                {loading ? <Skeleton h={300} /> : (
                    <ChartCard title="Humidity" subtitle="Average daily humidity (%)" icon="💧" accent="#34d399">
                        <ResponsiveContainer width="100%" height={220}>
                            <AreaChart data={chartDays} margin={{ top: 4, right: 8, bottom: 0, left: -10 }}>
                                <defs>
                                    <linearGradient id="gHum" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#34d399" stopOpacity={0.35} />
                                        <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                                <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)' }} axisLine={false} tickLine={false} />
                                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)' }} axisLine={false} tickLine={false} unit="%" />
                                <Tooltip content={<ChartTooltip />} />
                                <ReferenceLine y={60} stroke="rgba(52,211,153,0.3)" strokeDasharray="4 3" label={{ value: '60%', fontSize: 10, fill: 'rgba(52,211,153,0.6)' }} />
                                <Area type="monotone" dataKey="avghumidity" name="Humidity" stroke="#34d399" strokeWidth={2.5} fill="url(#gHum)" dot={{ r: 3, fill: '#34d399' }} unit="%" />
                            </AreaChart>
                        </ResponsiveContainer>
                        {first && last && <InsightStrip text={insight('Humidity', '%', first.avghumidity, last.avghumidity, '💧')} accent="#34d399" />}
                    </ChartCard>
                )}

                {/* 3 – Wind Speed */}
                {loading ? <Skeleton h={300} /> : (
                    <ChartCard title="Wind Speed" subtitle="Daily max wind (km/h)" icon="💨" accent="#818cf8">
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart data={chartDays} margin={{ top: 4, right: 8, bottom: 0, left: -10 }} barSize={28}>
                                <defs>
                                    <linearGradient id="gWind" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#818cf8" stopOpacity={0.9} />
                                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0.5} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                                <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)' }} axisLine={false} tickLine={false} unit=" km/h" />
                                <Tooltip content={<ChartTooltip />} />
                                <Bar dataKey="maxwind_kph" name="Max Wind" fill="url(#gWind)" radius={[6, 6, 0, 0]} unit=" km/h" />
                            </BarChart>
                        </ResponsiveContainer>
                        {first && last && <InsightStrip text={insight('Wind', ' km/h', first.maxwind_kph, last.maxwind_kph, '💨')} accent="#818cf8" />}
                    </ChartCard>
                )}

                {/* 4 – Rain Probability */}
                {loading ? <Skeleton h={300} /> : (
                    <ChartCard title="Rain Probability" subtitle="Daily chance of rain (%)" icon="🌧️" accent="#38bdf8">
                        <ResponsiveContainer width="100%" height={220}>
                            <AreaChart data={chartDays} margin={{ top: 4, right: 8, bottom: 0, left: -10 }}>
                                <defs>
                                    <linearGradient id="gRain" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                                <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)' }} axisLine={false} tickLine={false} />
                                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)' }} axisLine={false} tickLine={false} unit="%" />
                                <Tooltip content={<ChartTooltip />} />
                                <ReferenceLine y={50} stroke="rgba(56,189,248,0.3)" strokeDasharray="4 3" label={{ value: '50%', fontSize: 10, fill: 'rgba(56,189,248,0.6)' }} />
                                <Area type="monotone" dataKey="daily_chance_rain" name="Rain chance" stroke="#38bdf8" strokeWidth={2.5} fill="url(#gRain)" dot={{ r: 3, fill: '#38bdf8' }} unit="%" />
                            </AreaChart>
                        </ResponsiveContainer>
                        {first && last && <InsightStrip text={insight('Rain probability', '%', first.daily_chance_rain, last.daily_chance_rain, '🌧️')} accent="#38bdf8" />}
                    </ChartCard>
                )}
            </div>

            {/* ── Forecast table ───────────────────────────────────────── */}
            {!loading && data && (
                <div style={{
                    marginTop: '24px',
                    background: 'rgba(10,14,26,0.65)', backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.08)', borderRadius: '18px',
                    overflow: 'hidden',
                }}>
                    <div style={{ padding: '18px 24px 12px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', margin: 0 }}>
                            📅 7-Day Summary
                        </p>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                            <thead>
                                <tr style={{ color: 'rgba(255,255,255,0.35)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                                    {['Date', 'Condition', 'High', 'Low', 'Wind', 'Humidity', 'Rain %', 'UV'].map(h => (
                                        <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, fontSize: '11px', letterSpacing: '0.05em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {chartDays.map((d, i) => (
                                    <tr key={d.date} style={{
                                        borderBottom: i < chartDays.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                                        background: i % 2 === 0 ? 'rgba(255,255,255,0.015)' : 'transparent'
                                    }}>
                                        <td style={{ padding: '12px 16px', color: 'var(--text-primary)', fontWeight: 600 }}>{d.label}</td>
                                        <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.55)', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.condition}</td>
                                        <td style={{ padding: '12px 16px', color: '#f97316', fontWeight: 700 }}>{d.maxtemp_c.toFixed(1)}°</td>
                                        <td style={{ padding: '12px 16px', color: '#60a5fa' }}>{d.mintemp_c.toFixed(1)}°</td>
                                        <td style={{ padding: '12px 16px', color: '#818cf8' }}>{d.maxwind_kph} km/h</td>
                                        <td style={{ padding: '12px 16px', color: '#34d399' }}>{d.avghumidity}%</td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <span style={{ color: d.daily_chance_rain > 70 ? '#ef4444' : d.daily_chance_rain > 40 ? '#38bdf8' : 'rgba(255,255,255,0.45)' }}>
                                                {d.daily_chance_rain}%
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <span style={{
                                                background: d.uv >= 8 ? 'rgba(239,68,68,0.15)' : d.uv >= 5 ? 'rgba(251,146,60,0.15)' : 'rgba(52,211,153,0.1)',
                                                color: d.uv >= 8 ? '#ef4444' : d.uv >= 5 ? '#fb923c' : '#34d399',
                                                borderRadius: '6px', padding: '2px 8px', fontWeight: 700,
                                            }}>{d.uv}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </PageShell>
    );
}
