'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import PageShell from '@/components/layout/PageShell';
import { alertsStore } from '@/lib/alertsStore';
import LocationAutocomplete, { LocationResult } from '@/components/LocationAutocomplete';
import { WEATHER } from '@/config/constants';
import { useWeather } from '@/hooks/useWeather';

import { WeatherAlert, AlertCountChip, AlertCard, NoAlertsCard, ErrorCard, LoadingSkeleton } from '@/components/weather/AlertComponents';

interface AlertLocation { name: string; country: string; region: string; }

// ── Main Page ────────────────────────────────────────────────────────────────
export default function AlertsPage() {
    const [city, setCity] = useState<string>(WEATHER.DEFAULT_CITY);
    const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

    const { data, loading, error, refetch } = useWeather<{ alert: WeatherAlert[], location: AlertLocation }>({
        city,
        endpoint: 'alerts'
    });

    const alerts = data?.alert ?? [];
    const location = data?.location ?? null;

    useEffect(() => {
        if (!loading && data) {
            setLastRefresh(new Date());
            alertsStore.setCount(alerts.length);
        }
    }, [data, loading, alerts.length]);

    // Auto-refresh every 10 minutes
    useEffect(() => {
        const interval = setInterval(refetch, 600_000);
        return () => clearInterval(interval);
    }, [refetch]);

    const handleCityChange = (loc: LocationResult) => {
        setCity(loc.name);
    };

    return (
        <PageShell>
            {/* ── Header ──────────────────────────────────────────────── */}
            <div className="animate-fade-up-1" style={{ marginBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 3.5vw, 40px)', fontWeight: 700, fontStyle: 'italic', color: 'var(--text-primary)', margin: '0 0 6px', lineHeight: 1.1 }}>
                            Weather Alerts
                        </h1>
                        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
                            {location ? `${location.name}, ${location.country}` : 'Real-time warnings'}
                            {lastRefresh && <span style={{ marginLeft: '10px' }}>· {lastRefresh.toLocaleTimeString()}</span>}
                        </p>
                    </div>

                    {/* Location autocomplete */}
                    <div style={{ width: '260px' }}>
                        <LocationAutocomplete
                            onSelect={handleCityChange}
                            placeholder="Search city…"
                            accent="var(--rose)"
                            initialValue={city}
                        />
                    </div>
                </div>

                {/* Active count chip */}
                {!loading && (
                    <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <AlertCountChip count={alerts.length} />
                        <button
                            onClick={() => refetch()}
                            style={{
                                background: 'var(--glass-base)', border: '1px solid var(--glass-border)',
                                borderRadius: '100px', color: 'var(--text-secondary)',
                                fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase',
                                padding: '5px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                                transition: 'all 0.25s var(--ease-premium)',
                            }}
                        >
                            ↻ Refresh
                        </button>
                    </div>
                )}
            </div>

            {/* ── Content ─────────────────────────────────────────────── */}
            {loading ? (
                <LoadingSkeleton />
            ) : error ? (
                <ErrorCard message={error} />
            ) : alerts.length === 0 ? (
                <NoAlertsCard city={city} />
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {alerts.map((alert, i) => (
                        <AlertCard key={i} alert={alert} index={i} />
                    ))}
                </div>
            )}
        </PageShell>
    );
}


