'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';


// ── Leaflet default icon fix ──────────────────────────────────────────────────
if (typeof window !== 'undefined') {
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
}

// ── Types ─────────────────────────────────────────────────────────────────────
interface LeafletWeatherMapProps {
    centerLat: number;
    centerLon: number;
    locationName: string;
    temperature: number;
    weatherIcon?: string;
}

interface Particle {
    x: number; y: number;
    hist: { x: number; y: number }[];
    age: number; maxAge: number;
}

// ── Synthetic wind vector field ───────────────────────────────────────────────
function windAt(x: number, y: number, w: number, h: number) {
    const nx = (x / w) * 2 - 1;
    const ny = (y / h) * 2 - 1;
    const vx = 1.2 + 0.8 * Math.cos(ny * Math.PI * 1.4) + 0.3 * Math.sin(nx * Math.PI + ny * 0.5);
    const vy = 0.3 * Math.sin(nx * Math.PI * 2) + 0.12 * Math.cos(ny * 2.5);
    return { vx, vy };
}

// ── Wind Layer ────────────────────────────────────────────────────────────────
// KEY: canvas is mounted on map.getContainer() (outermost Leaflet div).
// Leaflet panes receive CSS translate() during panning, so a canvas inside
// a pane at top:0;left:0 ends up offset from the viewport — invisible.
// The container itself is never transformed, so the canvas sits correctly.
function WindLayer({ active }: { active: boolean }) {
    const map = useMap();

    useEffect(() => {
        if (!active) return;

        const container = map.getContainer();

        // Ensure we can stack children
        if (container.style.position === '') {
            container.style.position = 'relative';
        }

        const canvas = document.createElement('canvas');
        canvas.style.cssText =
            'position:absolute;top:0;left:0;pointer-events:none;z-index:450;';
        container.appendChild(canvas);

        // Size canvas to container's actual pixel dimensions
        const syncSize = () => {
            const w = container.offsetWidth;
            const h = container.offsetHeight;
            if (w > 0 && canvas.width !== w) canvas.width = w;
            if (h > 0 && canvas.height !== h) canvas.height = h;
        };
        syncSize();

        // ResizeObserver catches any layout changes
        const ro = new ResizeObserver(syncSize);
        ro.observe(container);
        map.on('resize', syncSize);

        // ── Particle pool ─────────────────────────────────────────────────
        const PARTICLES = 350;
        const TRAIL = 16;
        const SPEED = 2.0;

        const spawn = (): Particle => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            hist: [],
            age: Math.random() * 120,
            maxAge: 90 + Math.random() * 60,
        });

        let pts: Particle[] = [];
        let raf = 0;
        let seeded = false;

        const draw = () => {
            const ctx = canvas.getContext('2d');
            if (!ctx) { raf = requestAnimationFrame(draw); return; }

            const w = canvas.width;
            const h = canvas.height;

            if (!w || !h) {
                syncSize();
                raf = requestAnimationFrame(draw);
                return;
            }

            if (!seeded) {
                pts = Array.from({ length: PARTICLES }, spawn);
                seeded = true;
            }

            // Full transparent clear every frame — map tiles always show through
            ctx.clearRect(0, 0, w, h);

            pts.forEach((p, i) => {
                p.age++;
                const progress = p.age / p.maxAge;
                const fade =
                    progress < 0.12 ? progress / 0.12 :
                        progress > 0.75 ? (1 - progress) / 0.25 : 1;

                p.hist.push({ x: p.x, y: p.y });
                if (p.hist.length > TRAIL) p.hist.shift();

                const { vx, vy } = windAt(p.x, p.y, w, h);
                p.x += vx * SPEED;
                p.y += vy * SPEED;

                if (p.age >= p.maxAge || p.x < -4 || p.x > w + 4 || p.y < -4 || p.y > h + 4) {
                    pts[i] = spawn();
                    return;
                }

                if (p.hist.length < 2) return;

                // Draw fading trail from tail (dim) → head (bright)
                for (let j = 1; j < p.hist.length; j++) {
                    const t = j / p.hist.length;
                    const spd = Math.sqrt(vx * vx + vy * vy);
                    ctx.globalAlpha = t * fade * 0.85;
                    ctx.strokeStyle = `hsl(${168 + spd * 22}, 90%, ${52 + t * 18}%)`;
                    ctx.lineWidth = 0.7 + t * 1.5;
                    ctx.lineCap = 'round';
                    ctx.beginPath();
                    ctx.moveTo(p.hist[j - 1].x, p.hist[j - 1].y);
                    ctx.lineTo(p.hist[j].x, p.hist[j].y);
                    ctx.stroke();
                }
            });

            raf = requestAnimationFrame(draw);
        };

        // 200ms delay — ensures container has been painted and sized
        const t = setTimeout(() => { syncSize(); draw(); }, 200);

        return () => {
            clearTimeout(t);
            cancelAnimationFrame(raf);
            ro.disconnect();
            map.off('resize', syncSize);
            if (canvas.parentNode === container) container.removeChild(canvas);
        };
    }, [active, map]);

    return null;
}

// ── Temperature Heatmap Layer ────────────────────────────────────────────────
// Canvas-based — no external API key required.
// Draws radial gradient blobs per city using map.latLngToContainerPoint().
// Fallback climate data renders instantly; live WeatherAPI temps replace on arrival.

const HEAT_CITIES: { name: string; lat: number; lon: number; fallback: number }[] = [
    { name: 'London', lat: 51.51, lon: -0.13, fallback: 10 },
    { name: 'New York', lat: 40.71, lon: -74.01, fallback: 12 },
    { name: 'Tokyo', lat: 35.68, lon: 139.69, fallback: 15 },
    { name: 'Delhi', lat: 28.61, lon: 77.21, fallback: 30 },
    { name: 'Sydney', lat: -33.87, lon: 151.21, fallback: 22 },
    { name: 'Paris', lat: 48.86, lon: 2.35, fallback: 11 },
    { name: 'Dubai', lat: 25.20, lon: 55.27, fallback: 35 },
    { name: 'Moscow', lat: 55.75, lon: 37.62, fallback: 0 },
    { name: 'Rio de Janeiro', lat: -22.91, lon: -43.17, fallback: 28 },
    { name: 'Beijing', lat: 39.91, lon: 116.39, fallback: 14 },
    { name: 'Cairo', lat: 30.03, lon: 31.23, fallback: 28 },
    { name: 'Mumbai', lat: 19.08, lon: 72.88, fallback: 32 },
    { name: 'Los Angeles', lat: 34.05, lon: -118.24, fallback: 18 },
    { name: 'Seoul', lat: 37.57, lon: 126.98, fallback: 12 },
    { name: 'Mexico City', lat: 19.43, lon: -99.13, fallback: 20 },
    { name: 'Lagos', lat: 6.45, lon: 3.40, fallback: 30 },
    { name: 'Istanbul', lat: 41.01, lon: 28.96, fallback: 14 },
    { name: 'Karachi', lat: 24.86, lon: 67.01, fallback: 33 },
    { name: 'Jakarta', lat: -6.21, lon: 106.85, fallback: 29 },
    { name: 'Buenos Aires', lat: -34.60, lon: -58.38, fallback: 20 },
];

function tempColor(t: number, a: number): string {
    // 0°C→blue, 10°C→cyan, 20°C→yellow, 30°C→orange, 40°C+→red
    const n = Math.min(1, Math.max(0, t / 40));
    let r = 0, g = 0, b = 0;
    if (n < 0.25) { const f = n / 0.25; r = 0; g = Math.round(f * 220); b = 255; }
    else if (n < 0.50) { const f = (n - 0.25) / 0.25; r = Math.round(f * 200); g = 220; b = Math.round(255 * (1 - f)); }
    else if (n < 0.75) { const f = (n - 0.50) / 0.25; r = 255; g = Math.round(220 - f * 120); b = 0; }
    else { const f = (n - 0.75) / 0.25; r = 255; g = Math.round(100 - f * 100); b = 0; }
    return `rgba(${r},${g},${b},${a})`;
}

function TempHeatLayer({ active }: { active: boolean }) {
    const map = useMap();
    const dataRef = useRef<{ lat: number; lon: number; temp: number }[]>([]);

    useEffect(() => {
        if (!active) return;

        const container = map.getContainer();
        const canvas = document.createElement('canvas');
        canvas.style.cssText = 'position:absolute;top:0;left:0;pointer-events:none;z-index:400;';
        canvas.width = container.offsetWidth || 800;
        canvas.height = container.offsetHeight || 600;
        container.appendChild(canvas);

        // drawHeat MUST be declared before syncSize (syncSize calls it)
        const drawHeat = () => {
            const ctx = canvas.getContext('2d');
            if (!ctx || !dataRef.current.length) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const zoom = map.getZoom();
            const radius = Math.max(48, Math.min(220, 48 * Math.pow(1.5, zoom - 3)));
            dataRef.current.forEach(({ lat, lon, temp }) => {
                try {
                    const p = map.latLngToContainerPoint([lat, lon]);
                    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
                    g.addColorStop(0, tempColor(temp, 0.80));
                    g.addColorStop(0.45, tempColor(temp, 0.45));
                    g.addColorStop(1, tempColor(temp, 0));
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
                    ctx.fill();
                } catch { /* off-map */ }
            });
        };

        const syncSize = () => {
            const w = container.offsetWidth, h = container.offsetHeight;
            let changed = false;
            if (w > 0 && canvas.width !== w) { canvas.width = w; changed = true; }
            if (h > 0 && canvas.height !== h) { canvas.height = h; changed = true; }
            if (changed) drawHeat();
        };
        const ro = new ResizeObserver(syncSize);
        ro.observe(container);

        // Individual map.on() per event — Leaflet doesn't support space-separated names
        map.on('move', drawHeat);
        map.on('moveend', drawHeat);
        map.on('zoom', drawHeat);
        map.on('zoomend', drawHeat);

        let cancelled = false;
        async function fetchTemps() {
            // Render climate fallbacks immediately
            dataRef.current = HEAT_CITIES.map(c => ({ lat: c.lat, lon: c.lon, temp: c.fallback }));
            drawHeat();
            // Then replace with live API data
            const results = await Promise.allSettled(
                HEAT_CITIES.map(c => fetch(`/api/weather?city=${encodeURIComponent(c.name)}`).then(r => r.json()))
            );
            if (cancelled) return;
            dataRef.current = results.map((r, i) => {
                const fb = { lat: HEAT_CITIES[i].lat, lon: HEAT_CITIES[i].lon, temp: HEAT_CITIES[i].fallback };
                if (r.status !== 'fulfilled') return fb;
                const temp = r.value?.current?.temp_c;
                return temp != null ? { lat: HEAT_CITIES[i].lat, lon: HEAT_CITIES[i].lon, temp } : fb;
            });
            drawHeat();
        }
        fetchTemps();

        return () => {
            cancelled = true;
            map.off('move', drawHeat);
            map.off('moveend', drawHeat);
            map.off('zoom', drawHeat);
            map.off('zoomend', drawHeat);
            ro.disconnect();
            if (canvas.parentNode === container) container.removeChild(canvas);
        };
    }, [active, map]);

    return null;
}


// ── Rain Radar Layer ──────────────────────────────────────────────────────────
function RainRadarLayer({ active }: { active: boolean }) {
    const map = useMap();
    const layerRef = useRef<L.TileLayer | null>(null);

    useEffect(() => {
        if (!active) {
            if (layerRef.current) { map.removeLayer(layerRef.current); layerRef.current = null; }
            return;
        }

        let cancelled = false;

        async function load() {
            let timestamp: number | null = null;

            try {
                const res = await fetch('https://api.rainviewer.com/public/weather-maps.json');
                const json = await res.json();
                const past = json?.radar?.past ?? [];
                if (past.length > 0) {
                    timestamp = past[past.length - 1].time;

                }
            } catch (e) {
                console.warn('[RainViewer] API failed, using fallback', e);
            }

            if (cancelled) return;

            if (!timestamp) {
                timestamp = Math.floor(Date.now() / 600_000) * 600;
            }

            const url = `https://tilecache.rainviewer.com/v2/radar/${timestamp}/256/{z}/{x}/{y}/2/1_1.png`;
            const layer = L.tileLayer(url, {
                opacity: 0.6,
                zIndex: 500,
                attribution: 'RainViewer',
                crossOrigin: true,
                minZoom: 0,
                maxZoom: 18,
                updateWhenZooming: true,
                updateWhenIdle: true,
                keepBuffer: 8,
            });
            layer.setZIndex(500);
            layer.addTo(map);
            layerRef.current = layer;

            const redraw = () => { layerRef.current?.redraw(); };
            map.on('zoomend', redraw);
            map.on('moveend', redraw);
            (layer as any)._rvCleanup = () => {
                map.off('zoomend', redraw);
                map.off('moveend', redraw);
            };
        }

        load();
        return () => {
            cancelled = true;
            if (layerRef.current) {
                (layerRef.current as any)._rvCleanup?.();
                map.removeLayer(layerRef.current);
                layerRef.current = null;
            }
        };
    }, [active, map]);

    return null;
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function LeafletWeatherMap({
    centerLat, centerLon, locationName, temperature, weatherIcon = '☀️',
}: LeafletWeatherMapProps) {
    const [isSatellite, setIsSatellite] = useState(false);
    const [showWind, setShowWind] = useState(false);
    const [showRain, setShowRain] = useState(false);
    const [showTemp, setShowTemp] = useState(false);
    const [isDayNight, setIsDayNight] = useState(false);

    const osm = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    const esri = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    const esriLabels = 'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';

    // ── Outer wrapper: absolute inset-0 so parent's `relative` anchors it,
    //    premium rounded border & shadow applied as inline style.
    return (
        <div style={{
            position: 'absolute', inset: 0,
            borderRadius: '16px', overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
        }}>
            <MapContainer
                center={[centerLat, centerLon]}
                zoom={4}
                scrollWheelZoom
                style={{ width: '100%', height: '100%' }}
                zoomControl={false}
            >
                {/* Base tiles */}
                <TileLayer
                    url={isSatellite ? esri : osm}
                    attribution={isSatellite
                        ? 'Tiles &copy; Esri'
                        : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'}
                    zIndex={100}
                />

                {/* English place-name labels over satellite */}
                {isSatellite && (
                    <TileLayer url={esriLabels} attribution="" zIndex={600} opacity={1} />
                )}

                <WindLayer active={showWind} />
                <RainRadarLayer active={showRain} />
                <TempHeatLayer active={showTemp} />

                {isDayNight && (
                    <div style={{
                        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 402,
                        background: 'radial-gradient(ellipse at 72% 28%, rgba(0,0,60,0) 25%, rgba(0,0,30,0.7) 100%)',
                    }} />
                )}

                <Marker position={[centerLat, centerLon]}>
                    <Popup>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '22px' }}>{weatherIcon}</div>
                            <div style={{ fontWeight: 700, marginTop: '4px' }}>{locationName}</div>
                            <div style={{ color: '#f97316', fontSize: '15px', marginTop: '2px' }}>{temperature}°C</div>
                        </div>
                    </Popup>
                </Marker>
            </MapContainer>

            {/* ── Left-side control panel ── */}
            <div style={{
                position: 'absolute', top: '90px', left: '14px', zIndex: 1000,
                background: 'rgba(10,14,26,0.82)',
                backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)',
                border: '1px solid rgba(255,255,255,0.11)',
                borderRadius: '16px', padding: '10px 7px',
                display: 'flex', flexDirection: 'column', gap: '3px',
                boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
            }}>
                <p style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.1em', color: 'rgba(255,255,255,0.3)', textAlign: 'center', margin: '0 0 5px', textTransform: 'uppercase' }}>Layers</p>
                <LayerBtn active={isSatellite} onClick={() => setIsSatellite(v => !v)} icon="🛰️" label="SAT" />
                <Divider />
                <LayerBtn active={showWind} onClick={() => setShowWind(v => !v)} icon="💨" label="WIND" accent="#38bdf8" />
                <LayerBtn active={showRain} onClick={() => setShowRain(v => !v)} icon="🌧️" label="RAIN" accent="#818cf8" />
                <LayerBtn active={showTemp} onClick={() => setShowTemp(v => !v)} icon="🌡️" label="TEMP" accent="#f97316" />
                <Divider />
                <LayerBtn active={isDayNight} onClick={() => setIsDayNight(v => !v)} icon="🌓" label="NIGHT" />
            </div>

            {/* ── Wind badge (top-right) ── */}
            {showWind && (
                <div style={{
                    position: 'absolute', top: '90px', right: '14px', zIndex: 1000,
                    background: 'rgba(10,14,26,0.82)',
                    backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)',
                    border: '1px solid rgba(56,189,248,0.4)',
                    borderRadius: '12px', padding: '10px 14px',
                    boxShadow: '0 0 24px rgba(56,189,248,0.15)',
                    animation: 'mapFadeIn 0.3s ease',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                        <span style={{ fontSize: '20px' }}>💨</span>
                        <div>
                            <div style={{ fontWeight: 700, color: '#38bdf8', fontSize: '12px' }}>Wind Flow</div>
                            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', marginTop: '1px' }}>Particle stream</div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Rain legend (bottom-center) ── */}
            {showRain && (
                <div style={{
                    position: 'absolute', bottom: '28px', left: '50%', transform: 'translateX(-50%)',
                    zIndex: 1000,
                    background: 'rgba(10,14,26,0.82)',
                    backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)',
                    border: '1px solid rgba(255,255,255,0.11)',
                    borderRadius: '12px', padding: '8px 18px',
                    display: 'flex', alignItems: 'center', gap: '14px',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                    animation: 'mapFadeIn 0.3s ease',
                }}>
                    {[
                        { c: '#3dc8fa', l: 'Light' },
                        { c: '#50c878', l: 'Moderate' },
                        { c: '#fde047', l: 'Heavy' },
                        { c: '#ef4444', l: 'Extreme' },
                    ].map(({ c, l }) => (
                        <span key={l} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'rgba(255,255,255,0.75)' }}>
                            <span style={{ width: '11px', height: '11px', borderRadius: '50%', background: c, display: 'inline-block', boxShadow: `0 0 6px ${c}88` }} />
                            {l}
                        </span>
                    ))}
                </div>
            )}

            <style>{`
                .leaflet-popup-content-wrapper {
                    background: rgba(10,14,26,0.88) !important;
                    backdrop-filter: blur(18px) !important;
                    border: 1px solid rgba(255,255,255,0.12) !important;
                    color: #f1f5f9 !important;
                }
                .leaflet-popup-tip { background: rgba(10,14,26,0.88) !important; }
                .leaflet-container { background: #0d1117; }
                @keyframes mapFadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
            `}</style>
        </div>
    );
}

// ── LayerBtn ──────────────────────────────────────────────────────────────────
function Divider() {
    return <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)', margin: '2px 0' }} />;
}

function LayerBtn({
    active, onClick, icon, label,
    accent = 'rgba(148,163,184,0.9)',
}: {
    active: boolean; onClick: () => void; icon: string; label: string; accent?: string;
}) {
    const [hov, setHov] = useState(false);
    return (
        <button
            onClick={onClick}
            title={label}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            style={{
                width: '50px', height: '50px',
                borderRadius: '12px',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', gap: '2px',
                border: active ? `1px solid ${accent}55` : '1px solid transparent',
                background: active ? `${accent}18` : hov ? 'rgba(255,255,255,0.06)' : 'transparent',
                cursor: 'pointer', transition: 'all 0.2s ease',
                boxShadow: active ? `0 0 14px ${accent}30` : 'none',
                transform: active ? 'scale(1.07)' : hov ? 'scale(1.04)' : 'scale(1)',
            }}
        >
            <span style={{
                fontSize: '20px', lineHeight: 1,
                filter: active ? `drop-shadow(0 0 5px ${accent})` : 'none',
                transition: 'filter 0.2s',
            }}>{icon}</span>
            <span style={{ fontSize: '8px', fontWeight: 700, letterSpacing: '0.04em', color: active ? accent : 'rgba(255,255,255,0.3)' }}>
                {label}
            </span>
        </button>
    );
}
