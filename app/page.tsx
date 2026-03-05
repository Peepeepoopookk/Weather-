'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import PageShell from '@/components/layout/PageShell';
import { SkeletonCard } from '@/components/ui/Skeleton';
import LocationAutocomplete, { LocationResult } from '@/components/LocationAutocomplete';
import { TimeDisplay } from '@/components/weather/TimeDisplay';
import { useCity } from '@/context/CityContext';
import { useWeather } from '@/hooks/useWeather';
import { getIcon } from '@/utils/weatherIcons';
import { UVGauge } from '@/components/weather/UVGauge';
import { HourlyStrip } from '@/components/weather/HourlyStrip';

const DynamicWorldMap = dynamic(() => import('@/components/weather/WorldMap'), {
  ssr: false,
  loading: () => (
    <div style={{ width: '100%', height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '0.2em', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Loading map…</p>
    </div>
  ),
});

const DynamicForecastChart = dynamic(() => import('@/components/weather/ForecastChart').then(mod => mod.ForecastChart), {
  ssr: false,
  loading: () => <SkeletonCard height="220px" />
});

interface WeatherResponse {
  location: { name: string; country: string; localtime: string; tz_id: string; lat: number; lon: number; };
  current: {
    temp_c: number; wind_kph: number; wind_dir: string;
    humidity: number; vis_km: number; pressure_mb: number;
    uv: number; feelslike_c: number; precip_mm: number;
    condition: { text: string; code: number; };
  };
  forecast: {
    forecastday: Array<{
      date: string;
      hour?: Array<{ time: string; temp_c: number; condition: { text: string; code: number } }>;
      day: { maxtemp_c: number; mintemp_c: number; avgtemp_c: number; condition: { text: string; code: number; }; };
    }>;
  };
  ai_summary?: string;
  error?: string;
}

// Removed inline getIcon, UVGauge, and HourlyStrip. Now imported from components/weather

export default function Home() {
  const { city: queryCity, setCity } = useCity();

  const { data: weatherData, loading: isLoading, error: errorMsg } = useWeather<WeatherResponse>({
    city: queryCity,
    endpoint: 'weather'
  });

  const handleSelect = (loc: LocationResult) => setCity(loc.name);

  return (
    <PageShell>
      {/* ── Search ──────────────────────────────────────────── */}
      <div className="animate-fade-up-1" style={{ maxWidth: '480px', marginBottom: '32px' }}>
        <LocationAutocomplete
          onSelect={handleSelect}
          placeholder="Search city or region…"
          accent="var(--amber)"
          initialValue={queryCity}
        />
      </div>

      {/* Loading skeletons */}
      {isLoading && !weatherData && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
          <SkeletonCard height="280px" /><SkeletonCard height="280px" /><SkeletonCard height="280px" />
        </div>
      )}

      {/* ── Weather data ──────────────────────────────────── */}
      {!isLoading && weatherData && (() => {
        const w = weatherData;
        return (
          <div className="animate-fade-in">

            {/* ── HERO CARD ─────────────────────────────────── */}
            <div className="animate-fade-up-2" style={{
              position: 'relative',
              overflow: 'hidden',
              background: 'linear-gradient(135deg, rgba(232,184,75,0.06), rgba(255,255,255,0.04), rgba(168,216,240,0.04))',
              backdropFilter: 'blur(32px) saturate(200%)',
              WebkitBackdropFilter: 'blur(32px) saturate(200%)',
              border: '1px solid var(--glass-border)',
              borderRadius: '24px',
              padding: '40px 48px',
              marginBottom: '24px',
            }}>
              {/* Top amber gradient border */}
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
                background: 'linear-gradient(90deg, transparent 0%, rgba(232,184,75,0.6) 50%, transparent 100%)',
              }} />
              {/* Ambient orb top-right */}
              <div style={{
                position: 'absolute', top: '-100px', right: '-80px',
                width: '400px', height: '400px',
                background: 'radial-gradient(circle, rgba(232,184,75,0.08) 0%, transparent 65%)',
                pointerEvents: 'none',
              }} />

              <div className="hero-stats-wrap" style={{ justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
                <div>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--text-tertiary)', marginBottom: '8px' }}>
                    Current Conditions
                  </p>
                  <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1, marginBottom: '12px' }}>
                    {w.location.name}
                  </h1>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', letterSpacing: '0.08em' }}>
                    <span>{w.location.country}</span>
                    <span style={{ color: 'var(--text-tertiary)' }}>·</span>
                    <span>{new Date(w.location.localtime).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                    <span style={{ color: 'var(--text-tertiary)' }}>·</span>
                    <TimeDisplay tzId={w.location.tz_id || 'UTC'} />
                  </p>

                  {/* Tags */}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
                    <span style={{
                      padding: '4px 14px', borderRadius: '100px',
                      fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase',
                      background: 'var(--amber-glow)', color: 'var(--amber)',
                      border: '1px solid rgba(232,184,75,0.25)',
                    }}>
                      🌡️ {w.current.temp_c > 25 ? 'Hot' : w.current.temp_c > 15 ? 'Warm' : 'Cool'}
                    </span>
                    <span style={{
                      padding: '4px 14px', borderRadius: '100px',
                      fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase',
                      background: 'rgba(168,216,240,0.08)', color: 'var(--ice)',
                      border: '1px solid rgba(168,216,240,0.2)',
                    }}>
                      💨 {w.current.wind_kph} km/h
                    </span>
                    <span style={{
                      padding: '4px 14px', borderRadius: '100px',
                      fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase',
                      background: 'var(--glass-base)', color: 'var(--text-secondary)',
                      border: '1px solid var(--glass-border)',
                    }}>
                      {w.current.condition.text}
                    </span>
                  </div>

                  {/* AI summary — Cormorant Garamond italic */}
                  {w.ai_summary && (
                    <p style={{
                      fontFamily: "'Nunito', sans-serif", fontStyle: 'italic', fontSize: '15px',
                      color: 'var(--text-secondary)', lineHeight: 1.65,
                      maxWidth: '480px',
                      paddingLeft: '16px',
                      borderLeft: '2px solid rgba(232,184,75,0.30)',
                      marginTop: '8px',
                    }}>
                      {w.ai_summary}
                    </p>
                  )}
                </div>

                {/* Temperature display */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <p style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(64px, 8vw, 88px)',
                    fontWeight: 700,
                    color: 'var(--amber)',
                    lineHeight: 1,
                    textShadow: '0 0 60px rgba(232,184,75,0.30)',
                  }}>
                    {Math.round(w.current.temp_c)}°
                  </p>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
                    Feels {Math.round(w.current.feelslike_c)}°C
                  </p>
                </div>
              </div>
            </div>

            {/* ── METRIC CARDS 5-column ─────────────────────── */}
            <div className="animate-fade-up-3 metrics-grid" style={{ marginBottom: '24px' }}>
              {[
                { label: 'Temperature', value: Math.round(w.current.temp_c), unit: '°C', sub: `↑${Math.round(w.forecast.forecastday[0].day.maxtemp_c)}° ↓${Math.round(w.forecast.forecastday[0].day.mintemp_c)}°`, color: 'var(--amber)', dot: 'var(--amber)' },
                { label: 'Wind Speed', value: w.current.wind_kph, unit: ' km/h', sub: `Dir: ${w.current.wind_dir}`, color: 'var(--ice)', dot: 'var(--ice)' },
                { label: 'Humidity', value: w.current.humidity, unit: '%', sub: 'Relative humidity', color: '#7eb8d4', dot: '#7eb8d4' },
                { label: 'Visibility', value: w.current.vis_km, unit: ' km', sub: w.current.vis_km > 5 ? 'Good conditions' : 'Poor visibility', color: 'var(--sage)', dot: 'var(--sage)' },
                { label: 'Pressure', value: w.current.pressure_mb, unit: ' hPa', sub: `Precip: ${w.current.precip_mm}mm`, color: 'var(--violet)', dot: 'var(--violet)' },
              ].map((m, i) => (
                <div key={m.label} style={{
                  position: 'relative', overflow: 'hidden',
                  background: 'var(--glass-base)',
                  backdropFilter: 'blur(24px)',
                  WebkitBackdropFilter: 'blur(24px)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '18px',
                  padding: '20px',
                  transition: 'all 0.4s var(--ease-premium)',
                  animation: `fadeUp 500ms var(--ease-premium) ${0.3 + i * 0.06}s both`,
                }}>
                  {/* Top chrome line */}
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)' }} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: m.dot, display: 'inline-block', boxShadow: `0 0 6px ${m.dot}` }} />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>{m.label}</span>
                  </div>
                  <p style={{ fontFamily: 'var(--font-display)', fontSize: '36px', fontWeight: 700, color: m.color, lineHeight: 1, marginBottom: '8px' }}>
                    {m.value}<span style={{ fontSize: '16px', fontWeight: 400, opacity: 0.7 }}>{m.unit}</span>
                  </p>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.06em', color: 'var(--text-tertiary)', paddingTop: '8px', borderTop: '1px solid var(--glass-border)' }}>
                    {m.sub}
                  </p>
                </div>
              ))}

              {/* UV Gauge card */}
              <div style={{
                position: 'relative', overflow: 'hidden',
                background: 'var(--glass-base)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                border: '1px solid var(--glass-border)',
                borderRadius: '18px',
                padding: '20px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                animation: 'fadeUp 500ms var(--ease-premium) 0.60s both',
              }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', alignSelf: 'flex-start' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#e8b84b', display: 'inline-block' }} />
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>UV Index</span>
                </div>
                <UVGauge value={w.current.uv} />
              </div>
            </div>

            {/* ── HOURLY STRIP ──────────────────────────────── */}
            {w.forecast.forecastday[0]?.hour && (
              <div className="animate-fade-up-4" style={{
                position: 'relative', overflow: 'hidden',
                background: 'var(--glass-base)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                border: '1px solid var(--glass-border)',
                borderRadius: '20px',
                padding: '24px',
                marginBottom: '24px',
              }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)' }} />
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--text-tertiary)', marginBottom: '16px' }}>
                  Hourly Forecast
                </p>
                <HourlyStrip hours={w.forecast.forecastday[0].hour} />
              </div>
            )}

            {/* ── 7-DAY OUTLOOK ─────────────────────────────── */}
            <div className="animate-fade-up-4" style={{ marginBottom: '24px' }}>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--text-tertiary)', marginBottom: '14px' }}>
                7-Day Outlook
              </p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {w.forecast.forecastday.map((d, index) => {
                  const date = new Date(d.date);
                  const dayName = index === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
                  const icon = getIcon(d.day.condition.code);
                  return (
                    <div key={d.date} style={{
                      minWidth: '90px', flex: '1',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
                      padding: '14px 10px',
                      background: 'var(--glass-base)', border: '1px solid var(--glass-border)',
                      borderRadius: '14px', transition: 'all 0.3s var(--ease-premium)',
                    }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.15em', textTransform: 'uppercase', color: index === 0 ? 'var(--amber)' : 'var(--text-tertiary)', fontWeight: index === 0 ? 600 : 400 }}>{dayName}</span>
                      <span style={{ fontSize: '22px' }} title={d.day.condition.text}>{icon}</span>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 600, color: 'var(--amber)' }}>{Math.round(d.day.maxtemp_c)}°</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-tertiary)' }}>{Math.round(d.day.mintemp_c)}°</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── TEMPERATURE TREND ─────────────────────────── */}
            <div className="animate-fade-up-5" style={{
              position: 'relative', overflow: 'hidden',
              background: 'var(--glass-base)',
              backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
              border: '1px solid var(--glass-border)', borderRadius: '20px',
              padding: '28px', marginBottom: '24px',
            }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)' }} />
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 600, fontStyle: 'italic', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Temperature Trend
              </p>
              <DynamicForecastChart data={w.forecast.forecastday.map(d => ({
                date: d.date, maxtemp_c: d.day.maxtemp_c, mintemp_c: d.day.mintemp_c, avgtemp_c: d.day.avgtemp_c, condition: d.day.condition.text,
              }))} />
            </div>

            {/* ── WORLD MAP ─────────────────────────────────── */}
            <div style={{
              position: 'relative', overflow: 'hidden',
              border: '1px solid var(--glass-border)', borderRadius: '20px',
            }}>
              <DynamicWorldMap
                centerLat={w.location.lat} centerLon={w.location.lon}
                temperature={w.current.temp_c} locationName={w.location.name}
                themeCondition={w.current.temp_c > 25 ? 'hot' : w.current.temp_c > 15 ? 'warm' : w.current.temp_c < 5 ? 'cold' : 'cool'}
              />
            </div>
          </div>
        );
      })()}

      {/* Error state */}
      {!isLoading && errorMsg && (
        <div style={{
          textAlign: 'center', padding: '80px 20px',
          fontFamily: 'var(--font-mono)', color: 'var(--rose)', fontSize: '13px',
          letterSpacing: '0.1em',
        }}>
          {errorMsg}
        </div>
      )}

      {/* ── STATUS BAR ──────────────────────────────────────── */}
      <div className="atm-status-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="atm-dot" />
          <span>Live · WeatherAPI</span>
        </div>
        {weatherData && (
          <span>{weatherData.location.lat.toFixed(2)}°N {weatherData.location.lon.toFixed(2)}°E</span>
        )}
        <span>v2.0 · Atmosphera</span>
      </div>
    </PageShell>
  );
}