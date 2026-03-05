'use client';

import PageShell from '@/components/layout/PageShell';
import dynamic from 'next/dynamic';
import { useCity } from '@/context/CityContext';
import { useEffect, useState } from 'react';
import TopNav from '@/components/layout/TopNav';
import Sidebar from '@/components/layout/Sidebar';
import LocationAutocomplete, { LocationResult } from '@/components/LocationAutocomplete';

const DynamicLeafletMap = dynamic(() => import('@/components/map/LeafletWeatherMap'), {
    ssr: false,
    loading: () => (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-secondary)' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Initialising map…</p>
        </div>
    ),
});

export default function MapPage() {
    const { city, setCity } = useCity();
    const [mapData, setMapData] = useState<{ lat: number; lon: number; temp: number } | null>(null);

    const handleLocationSelect = (loc: LocationResult) => {
        setCity(loc.name);
    };

    useEffect(() => {
        let cancelled = false;
        async function fetchMapData() {
            try {
                const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
                const json = await res.json();
                if (!cancelled) {
                    setMapData({ lat: json.location.lat, lon: json.location.lon, temp: json.current.temp_c });
                }
            } catch (err) {
                console.error(err);
            }
        }
        fetchMapData();
        return () => { cancelled = true; };
    }, [city]);

    return (
        // Full-height shell: TopNav + sidebar + map filling the rest
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
            <TopNav />

            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                <Sidebar />

                {/* Map area — no padding, just the map filling everything */}
                <main style={{ flex: 1, position: 'relative', overflow: 'hidden', minWidth: 0 }}>
                    {/* Page title overlay (left) */}
                    <div style={{
                        position: 'absolute', top: 0, left: 0,
                        zIndex: 500, pointerEvents: 'none',
                        padding: '20px 24px 0',
                    }}>
                        <div style={{
                            display: 'inline-block',
                            background: 'var(--glass-default)',
                            backdropFilter: 'var(--blur-md)',
                            WebkitBackdropFilter: 'var(--blur-md)',
                            border: '1px solid var(--glass-border)',
                            borderRadius: 'var(--radius-lg)',
                            padding: '10px 20px',
                            boxShadow: 'var(--shadow-elevation-medium-dark)',
                        }}>
                            <h1 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                                🗺️ Global Map
                            </h1>
                            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                                {city} · Wind · Precipitation · Satellite
                            </p>
                        </div>
                    </div>

                    {/* Floating autocomplete search (top-right) */}
                    <div style={{
                        position: 'absolute', top: '20px', right: '24px',
                        zIndex: 500, width: '280px',
                    }}>
                        <LocationAutocomplete
                            onSelect={handleLocationSelect}
                            placeholder="Search location…"
                            accent="#22d3ee"
                            initialValue={city}
                        />
                    </div>

                    {/* Map itself — fills the entire main area */}
                    {mapData ? (
                        <DynamicLeafletMap
                            centerLat={mapData.lat}
                            centerLon={mapData.lon}
                            temperature={Math.round(mapData.temp)}
                            locationName={city}
                            weatherIcon="☀️"
                        />
                    ) : (
                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-secondary)' }}>
                            <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                                <div style={{ fontSize: '32px', marginBottom: '12px' }}>🌍</div>
                                <p>Locating <strong style={{ color: 'var(--text-primary)' }}>{city}</strong>…</p>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
