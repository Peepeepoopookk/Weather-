import { NextRequest } from 'next/server';
import { WEATHER } from '@/config/constants';

export async function GET(req: NextRequest) {
    const city = req.nextUrl.searchParams.get('city') || WEATHER.DEFAULT_CITY;
    const apiKey = process.env.WEATHER_API_KEY;

    if (!apiKey) {
        return Response.json({ error: 'API key not configured' }, { status: 500 });
    }

    try {
        const res = await fetch(
            `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${encodeURIComponent(city)}&days=7&aqi=no&alerts=no`,
            { next: { revalidate: 1800 } } // cache 30 min
        );

        if (!res.ok) {
            return Response.json({ error: `WeatherAPI error: ${res.status}` }, { status: res.status });
        }

        const data = await res.json();

        const days = (data.forecast?.forecastday ?? []).map((fd: any) => ({
            date: fd.date,
            maxtemp_c: fd.day.maxtemp_c,
            mintemp_c: fd.day.mintemp_c,
            avgtemp_c: fd.day.avgtemp_c,
            maxwind_kph: fd.day.maxwind_kph,
            avghumidity: fd.day.avghumidity,
            totalprecip_mm: fd.day.totalprecip_mm,
            daily_chance_rain: fd.day.daily_chance_of_rain ?? 0,
            daily_chance_snow: fd.day.daily_chance_of_snow ?? 0,
            uv: fd.day.uv,
            condition: fd.day.condition.text,
        }));

        return Response.json({
            location: data.location,
            current: data.current,
            days,
        });
    } catch (err) {
        console.error('[/api/analytics]', err);
        return Response.json({ error: 'Failed to fetch analytics data' }, { status: 500 });
    }
}
