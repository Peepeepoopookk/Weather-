'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import PageShell from '@/components/layout/PageShell';
import LocationAutocomplete, { LocationResult } from '@/components/LocationAutocomplete';
import { weatherApi } from '@/services/weatherApi';

import { LiveFeedCard, LiveFeedSkeleton } from '@/components/weather/LiveFeedCard';
import type { CityWeather } from '@/components/weather/LiveFeedCard';

const REFRESH_MS = 60_000;

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function LiveFeedPage() {
    const [cities, setCities] = useState<string[]>([]);
    const [isInitialLoad, setIsInitialLoad] = useState(true);
    const [feed, setFeed] = useState<CityWeather[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
    const [countdown, setCountdown] = useState(REFRESH_MS / 1000);
    const [acKey, setAcKey] = useState(0);

    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Initial load from storage
    useEffect(() => {
        const stored = localStorage.getItem('liveFeedCities');
        if (stored) {
            try { setCities(JSON.parse(stored)); } catch { setCities([]); }
        } else {
            setCities([]);
        }
        setIsInitialLoad(false);
    }, []);

    const fetchFeed = useCallback(async () => {
        if (isInitialLoad) return;
        if (cities.length === 0) {
            setFeed([]);
            setLoading(false);
            return;
        }

        try {
            const controller = new AbortController();
            const res = await weatherApi.getLiveFeed(cities, controller.signal) as any;
            setFeed(res.feed ?? []);
            setLastRefresh(new Date());
            setCountdown(REFRESH_MS / 1000);
            setError('');
        } catch (e: any) {
            setError(e.message ?? 'Unknown error');
        } finally {
            setLoading(false);
        }
    }, [cities, isInitialLoad]);

    // Refresh when cities change or periodic timeout
    useEffect(() => {
        if (isInitialLoad) return;
        if (feed.length === 0) setLoading(true);
        fetchFeed();
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = setInterval(fetchFeed, REFRESH_MS);
        return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    }, [fetchFeed, isInitialLoad]);

    // Countdown ticker
    useEffect(() => {
        countdownRef.current = setInterval(() => setCountdown(c => Math.max(0, c - 1)), 1_000);
        return () => { if (countdownRef.current) clearInterval(countdownRef.current); };
    }, []);

    const handleRefresh = () => {
        setLoading(true);
        if (intervalRef.current) clearInterval(intervalRef.current);
        fetchFeed().then(() => {
            intervalRef.current = setInterval(fetchFeed, REFRESH_MS);
        });
    };

    const handleRemoveCity = (cityToRemove: string) => {
        const newCities = cities.filter(c => c !== cityToRemove);
        setCities(newCities);
        localStorage.setItem('liveFeedCities', JSON.stringify(newCities));
    };

    return (
        <PageShell>
            {/* ── Header ──────────────────────────────────────────── */}
            <div className="animate-fade-up-1" style={{ marginBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                        <h1 style={{
                            fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 3.5vw, 40px)',
                            fontWeight: 700, fontStyle: 'italic', color: 'var(--text-primary)',
                            margin: '0 0 6px', lineHeight: 1.1,
                        }}>
                            Live Weather Feed
                        </h1>
                        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
                            {cities.length} global cities · Real-time conditions
                            {lastRefresh && <span style={{ marginLeft: '8px' }}>· {lastRefresh.toLocaleTimeString()}</span>}
                        </p>
                    </div>

                    {/* Controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', flex: 1, minWidth: '300px', justifyContent: 'flex-end' }}>
                        <div style={{ flex: 1, maxWidth: '340px' }}>
                            <LocationAutocomplete
                                key={acKey}
                                placeholder="Add a city to Live Feed..."
                                accent="var(--amber)"
                                onSelect={(loc) => {
                                    const newCityName = loc.name;
                                    if (!cities.includes(newCityName)) {
                                        const updated = [...cities, newCityName];
                                        setCities(updated);
                                        localStorage.setItem('liveFeedCities', JSON.stringify(updated));
                                    }
                                    setAcKey(k => k + 1);
                                }}
                            />
                        </div>
                        {/* Countdown badge */}
                        {!loading && (
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '7px',
                                background: 'rgba(125,184,154,0.08)', border: '1px solid rgba(125,184,154,0.22)',
                                borderRadius: '100px', padding: '5px 14px',
                                fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase',
                                color: 'var(--sage)',
                            }}>
                                <span style={{
                                    width: '6px', height: '6px', borderRadius: '50%', background: 'var(--sage)',
                                    display: 'inline-block', boxShadow: '0 0 6px var(--sage)',
                                    animation: 'pulsingDot 2s infinite',
                                }} />
                                {countdown}s
                            </div>
                        )}

                        {/* Manual refresh */}
                        <button
                            onClick={handleRefresh}
                            disabled={loading}
                            style={{
                                background: 'var(--glass-base)', border: '1px solid var(--glass-border)',
                                borderRadius: '100px', color: 'var(--text-secondary)',
                                fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase',
                                padding: '6px 16px', cursor: loading ? 'not-allowed' : 'pointer',
                                display: 'flex', alignItems: 'center', gap: '6px', opacity: loading ? 0.5 : 1,
                                transition: 'all 0.25s var(--ease-premium)',
                            }}
                        >
                            <span style={{ display: 'inline-block', animation: loading ? 'spin 1s linear infinite' : 'none', fontSize: '12px' }}>↻</span>
                            Refresh
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Error ─────────────────────────────────────────────────── */}
            {error && (
                <div style={{
                    background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
                    borderRadius: '14px', padding: '16px 20px', color: '#f87171', marginBottom: '24px',
                    display: 'flex', gap: '10px', alignItems: 'center', fontSize: '14px',
                }}>
                    ⚠️ {error}
                </div>
            )}

            {/* ── Card grid (2-column Atmosphera) ─────────────────────── */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
                gap: '18px',
            }}>
                {loading
                    ? Array.from({ length: Math.max(cities.length, 3) }).map((_, i) => <LiveFeedSkeleton key={i} />)
                    : feed.map((city, i) => (
                        <LiveFeedCard key={city.city} data={city} index={i} onRemove={handleRemoveCity} />
                    ))
                }
                {!loading && cities.length === 0 && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px 20px', fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                        You have not added any cities to your Live Feed yet.
                    </div>
                )}
            </div>

            {/* ── Footer note ──────────────────────────────────────── */}
            {!loading && feed.length > 0 && (
                <p style={{
                    textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '9px',
                    letterSpacing: '0.2em', textTransform: 'uppercase',
                    color: 'var(--text-tertiary)', marginTop: '32px',
                }}>
                    WeatherAPI.com · Auto-refresh 60s
                </p>
            )}
        </PageShell>
    );
}
