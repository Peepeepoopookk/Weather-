export interface WeatherData {
    location: {
        name: string;
        region: string;
        country: string;
        lat: number;
        lon: number;
        localtime: string;
        tz_id: string;
    };
    current: {
        temp_c: number;
        temp_f: number;
        condition: {
            text: string;
            code: number;
        };
        wind_kph: number;
        wind_dir: string;
        pressure_mb: number;
        precip_mm: number;
        humidity: number;
        cloud: number;
        feelslike_c: number;
        feelslike_f: number;
        vis_km: number;
        uv: number;
        gust_kph: number;
    };
    forecast: {
        forecastday: Array<{
            date: string;
            date_epoch: number;
            day: {
                maxtemp_c: number;
                mintemp_c: number;
                avgtemp_c: number;
                maxwind_kph: number;
                totalprecip_mm: number;
                avgvis_km: number;
                avghumidity: number;
                condition: {
                    text: string;
                    code: number;
                };
                uv: number;
            };
        }>;
    };
}

export class WeatherAPIError extends Error {
    constructor(message: string, public status?: number) {
        super(message);
        this.name = 'WeatherAPIError';
    }
}

/**
 * Fetch weather data from WeatherAPI
 * Uses Next.js fetch cache with 600s (10 min) revalidation
 */
export async function getWeatherData(query: string): Promise<WeatherData> {
    const apiKey = process.env.WEATHER_API_KEY;
    if (!apiKey) {
        throw new WeatherAPIError('WEATHER_API_KEY is not configured', 500);
    }

    // WeatherAPI forecast.json endpoint includes both current and forecast data
    const url = new URL('https://api.weatherapi.com/v1/forecast.json');
    url.searchParams.set('key', apiKey);
    url.searchParams.set('q', query || 'auto:ip'); // Fallback to IP if query is empty
    url.searchParams.set('days', '7');
    url.searchParams.set('aqi', 'no');
    url.searchParams.set('alerts', 'no');

    try {
        const response = await fetch(url.toString(), {
            next: { revalidate: 600 }, // Cache for 600 seconds
        });

        if (!response.ok) {
            if (response.status === 400) {
                throw new WeatherAPIError('Location not found. Please try another city.', 404);
            }
            if (response.status === 401 || response.status === 403) {
                throw new WeatherAPIError('Invalid API key or unauthorized.', 401);
            }
            throw new WeatherAPIError(`WeatherAPI error: ${response.statusText}`, response.status);
        }

        const data = await response.json();

        // Quick validation to ensure expected structural data
        if (!data.location || !data.current || !data.forecast) {
            throw new WeatherAPIError('Invalid response format from WeatherAPI', 500);
        }

        return data as WeatherData;
    } catch (error) {
        // If it's already our custom error, rethrow
        if (error instanceof WeatherAPIError) {
            throw error;
        }
        // Handle network failures (e.g. DNS failure, timeout)
        throw new WeatherAPIError('Network failure. Unable to reach weather service.', 503);
    }
}

/**
 * Maps WeatherAPI condition codes to our internal UI weather states
 * clear | night | cloudy | rain | storm | snow
 */
export function mapWeatherConditionToUI(code: number, isDay: boolean = true): 'clear' | 'night' | 'cloudy' | 'rain' | 'storm' | 'snow' {
    // WeatherAPI condition codes reference: https://www.weatherapi.com/docs/weather_conditions.json

    // Sunny / Clear
    if (code === 1000) return isDay ? 'clear' : 'night';

    // Cloudy conditions
    if ([1003, 1006, 1009, 1030, 1135, 1148].includes(code)) return 'cloudy';

    // Rain / Drizzle conditions
    if ([1063, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1240, 1243, 1246].includes(code)) return 'rain';

    // Snow / Ice conditions
    if ([1066, 1069, 1072, 1114, 1117, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1249, 1252, 1255, 1258, 1261, 1264].includes(code)) return 'snow';

    // Thunderstorm / Severe conditions
    if ([1087, 1273, 1276, 1279, 1282].includes(code)) return 'storm';

    // Default fallback
    return isDay ? 'clear' : 'night';
}

/**
 * Maps weather condition to corresponding emoji/icon
 */
export function getWeatherIcon(code: number, isDay: boolean = true): string {
    const uiState = mapWeatherConditionToUI(code, isDay);
    switch (uiState) {
        case 'clear': return '☀️';
        case 'night': return '🌙';
        case 'cloudy': return '☁️';
        case 'rain': return '🌧️';
        case 'storm': return '⛈️';
        case 'snow': return '❄️';
        default: return '🌤️';
    }
}
