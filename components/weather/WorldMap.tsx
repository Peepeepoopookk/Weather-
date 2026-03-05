'use client';

import React, { useMemo } from 'react';
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps';

// TopoJSON URL for the world map
const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

interface WorldMapProps {
    centerLat: number;
    centerLon: number;
    temperature: number;
    locationName: string;
    themeCondition?: 'hot' | 'warm' | 'cool' | 'cold' | 'rain' | 'default';
}

export default function WorldMap({
    centerLat,
    centerLon,
    temperature,
    locationName,
    themeCondition = 'default',
}: WorldMapProps) {

    // Map our UI condition to a marker color matching the badge tokens
    const markerColor = useMemo(() => {
        switch (themeCondition) {
            case 'hot': return 'var(--data-hot)';
            case 'warm': return 'var(--data-warm)';
            case 'cool': return 'var(--data-cool)';
            case 'cold': return 'var(--data-cyan)';
            case 'rain': return 'var(--data-wind)';
            default: return 'var(--text-primary)';
        }
    }, [themeCondition]);

    return (
        <div style={{ width: '100%', height: '100%', minHeight: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ComposableMap
                projection="geoMercator"
                projectionConfig={{
                    scale: 120, // Adjusted scale for full world view
                    center: [centerLon, centerLat], // Center the map on the searched city
                }}
                style={{ width: '100%', height: 'auto' }}
            >
                <Geographies geography={geoUrl}>
                    {({ geographies }: { geographies: any[] }) =>
                        geographies.map((geo: any) => (
                            <Geography
                                key={geo.rsmKey}
                                geography={geo}
                                fill="var(--glass-subtle)" // Base country color matches our glass theme
                                stroke="var(--glass-border)" // Thin borders
                                strokeWidth={0.5}
                                style={{
                                    default: { outline: 'none' },
                                    hover: { fill: 'var(--glass-default)', outline: 'none', transition: 'fill 0.2s' },
                                    pressed: { outline: 'none' },
                                }}
                            />
                        ))
                    }
                </Geographies>

                <Marker coordinates={[centerLon, centerLat]}>
                    <g transform="translate(-12, -24)">
                        {/* Pin Drop SVG */}
                        <path
                            d="M12 0C7.58 0 4 3.58 4 8c0 5.25 8 16 8 16s8-10.75 8-16c0-4.42-3.58-8-8-8z"
                            fill={markerColor}
                            opacity={0.9}
                        />
                        {/* Inner Circle / Dot */}
                        <circle cx="12" cy="8" r="3" fill="var(--bg-base)" />
                    </g>
                    {/* Text Tooltip above marker */}
                    <text
                        y="-32"
                        textAnchor="middle"
                        style={{
                            fontFamily: 'var(--font-inter, sans-serif)',
                            fontSize: '14px',
                            fontWeight: 600,
                            fill: 'var(--text-primary)',
                            filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.8))' // Ensure legibility over map
                        }}
                    >
                        {locationName} · {Math.round(temperature)}°
                    </text>
                </Marker>
            </ComposableMap>
        </div>
    );
}
