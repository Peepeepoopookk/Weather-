import { NextRequest } from 'next/server';
import { WEATHER } from '@/config/constants';

export async function GET(req: NextRequest) {
    const city = req.nextUrl.searchParams.get('city') || WEATHER.DEFAULT_CITY;
    const apiKey = process.env.WEATHER_API_KEY;

    if (!apiKey) {
        return Response.json({ alert: [] }, { status: 500 });
    }

    try {
        const res = await fetch(
            `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${encodeURIComponent(city)}&days=1&alerts=yes`,
            { next: { revalidate: 600 } } // cache 10 min
        );

        if (!res.ok) {
            return Response.json({ alert: [] }, { status: res.status });
        }

        const data = await res.json();
        // WeatherAPI returns { alerts: { alert: [...] } }
        const alerts = data?.alerts?.alert ?? [];
        return Response.json({ alert: alerts, location: data?.location });
    } catch (err) {
        console.error('[/api/alerts]', err);
        return Response.json({ alert: [] }, { status: 500 });
    }
}
