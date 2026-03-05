import { NextResponse } from 'next/server';
import { getWeatherData, WeatherAPIError } from '@/lib/weather';
import { generateWeatherSummary } from '@/lib/generateSummary';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const city = searchParams.get('city');

        if (!city) {
            return NextResponse.json(
                { error: 'Query parameter "city" is required' },
                { status: 400 }
            );
        }

        const data = await getWeatherData(city);

        // Generate rule-based natural language summary server-side
        const ai_summary = generateWeatherSummary({
            temperature: data.current.temp_c,
            condition: data.current.condition.text,
            humidity: data.current.humidity,
            windSpeed: data.current.wind_kph
        });

        // Inject summary into the response payload
        return NextResponse.json({ ...data, ai_summary });

    } catch (error) {
        if (error instanceof WeatherAPIError) {
            return NextResponse.json(
                { error: error.message },
                { status: error.status || 500 }
            );
        }

        return NextResponse.json(
            { error: 'Internal server error while fetching weather data' },
            { status: 500 }
        );
    }
}
