import { NextResponse } from 'next/server';

const API_KEY = process.env.WEATHER_API_KEY;



export async function GET(request: Request) {
    if (!API_KEY) {
        return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
    }

    const { searchParams } = new URL(request.url);
    const citiesParam = searchParams.get('cities');
    const citiesStr = citiesParam ? citiesParam.split(',').map(c => c.trim()).filter(Boolean) : [];

    if (citiesStr.length === 0) {
        return NextResponse.json({ feed: [] }, { headers: { 'Cache-Control': 'no-store' } });
    }

    try {
        const results = await Promise.allSettled(
            citiesStr.map(async (city) => {
                const url = `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${encodeURIComponent(city)}&aqi=no`;
                const res = await fetch(url, { next: { revalidate: 0 } });
                if (!res.ok) {
                    const err = await res.json().catch(() => ({}));
                    throw new Error(err?.error?.message ?? `HTTP ${res.status}`);
                }
                const json = await res.json();
                return {
                    city,
                    name: json.location?.name ?? city,
                    country: json.location?.country ?? '',
                    temp_c: json.current?.temp_c ?? 0,
                    feelslike_c: json.current?.feelslike_c ?? 0,
                    condition: json.current?.condition?.text ?? 'Unknown',
                    icon: json.current?.condition?.icon ?? '',
                    humidity: json.current?.humidity ?? 0,
                    wind_kph: json.current?.wind_kph ?? 0,
                    wind_dir: json.current?.wind_dir ?? '',
                    uv: json.current?.uv ?? 0,
                    pressure_mb: json.current?.pressure_mb ?? 0,
                    vis_km: json.current?.vis_km ?? 0,
                    last_updated: json.current?.last_updated ?? '',
                    is_day: json.current?.is_day ?? 1,
                };
            })
        );

        const feed = results.map((r, i) => {
            if (r.status === 'fulfilled') return { ...r.value, error: null };
            return { city: citiesStr[i], error: (r.reason as Error).message };
        });

        return NextResponse.json({ feed }, {
            headers: { 'Cache-Control': 'no-store' },
        });
    } catch (e: any) {
        return NextResponse.json({ error: e.message ?? 'Internal error' }, { status: 500 });
    }
}
