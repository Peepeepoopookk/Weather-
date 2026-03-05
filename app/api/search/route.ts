import { NextResponse } from 'next/server';

const API_KEY = process.env.WEATHER_API_KEY;

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') ?? '';

    if (!query.trim() || query.trim().length < 2) {
        return NextResponse.json([], { headers: { 'Cache-Control': 'no-store' } });
    }

    if (!API_KEY) {
        return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
    }

    try {
        const url = `https://api.weatherapi.com/v1/search.json?key=${API_KEY}&q=${encodeURIComponent(query)}`;
        const res = await fetch(url, { next: { revalidate: 0 } });

        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            return NextResponse.json(
                { error: err?.error?.message ?? `HTTP ${res.status}` },
                { status: res.status }
            );
        }

        const data = await res.json();
        // data is an array of { id, name, region, country, lat, lon, url }
        return NextResponse.json(data, {
            headers: { 'Cache-Control': 'no-store' },
        });
    } catch (e: any) {
        return NextResponse.json({ error: e.message ?? 'Internal error' }, { status: 500 });
    }
}
