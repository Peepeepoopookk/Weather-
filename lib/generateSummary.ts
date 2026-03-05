export interface WeatherSummaryOptions {
    temperature: number;
    condition: string;
    humidity: number;
    windSpeed: number; // in kph
}

/**
 * Generates a short, intelligent, human-sounding natural language summary 
 * without relying on external AI API calls.
 */
export function generateWeatherSummary({
    temperature,
    condition,
    humidity,
    windSpeed
}: WeatherSummaryOptions): string {
    const tempDesc = temperature >= 30 ? 'hot'
        : temperature >= 22 ? 'warm'
            : temperature >= 15 ? 'mild'
                : temperature >= 5 ? 'cool'
                    : temperature >= -5 ? 'cold'
                        : 'freezing';

    const cleanCondition = condition.toLowerCase().trim();

    // 1. Temperature and condition
    const sentence1 = `Expect ${tempDesc} temperatures with ${cleanCondition}.`;

    // 2. Humidity and wind
    const humidityDesc = humidity > 70 ? 'high humidity'
        : humidity < 30 ? 'dry air'
            : 'moderate humidity';

    const windDesc = windSpeed > 40 ? 'strong winds'
        : windSpeed > 20 ? 'a noticeable breeze'
            : 'gentle winds';

    const sentence2 = `Currently experiencing ${humidityDesc} alongside ${windDesc}.`;

    // 3. Overall vibe / Advisory
    let sentence3 = '';
    const isPleasant = temperature >= 18 && temperature <= 26 && humidity < 65 && windSpeed < 25 && !cleanCondition.includes('rain') && !cleanCondition.includes('snow') && !cleanCondition.includes('storm');

    if (isPleasant) {
        sentence3 = 'Overall, it’s a very comfortable day to be outdoors.';
    } else if (cleanCondition.includes('rain') || cleanCondition.includes('drizzle') || cleanCondition.includes('shower')) {
        sentence3 = 'Make sure to keep an umbrella handy.';
    } else if (cleanCondition.includes('snow') || cleanCondition.includes('ice') || cleanCondition.includes('blizzard')) {
        sentence3 = 'Dress warmly and travel safely today.';
    } else if (cleanCondition.includes('storm') || cleanCondition.includes('thunder')) {
        sentence3 = 'Best to stay indoors and avoid the severe weather.';
    } else if (temperature >= 30) {
        sentence3 = 'Remember to stay hydrated in the heat.';
    } else if (temperature < 5) {
        sentence3 = 'Bundle up if you are heading outside.';
    } else {
        sentence3 = 'A fairly standard day for this type of weather.';
    }

    return `${sentence1} ${sentence2} ${sentence3}`;
}
