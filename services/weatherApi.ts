import { UI } from '@/config/constants';

interface CacheEntry<T> {
    data: T;
    timestamp: number;
}

/**
 * Generic fetcher with:
 * - 10-minute localStorage caching
 * - Automatic retries
 * - AbortController integration
 */
export async function fetchWithCache<T>(
    url: string,
    options: RequestInit & { ttl?: number } = {},
    retries = UI.API_MAX_RETRIES
): Promise<T> {
    const ttl = options.ttl ?? UI.API_CACHE_TTL_MS;
    // Check localStorage cache first
    const cacheKey = `weather_cache_${url}`;
    try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
            const parsed: CacheEntry<T> = JSON.parse(cached);
            if (Date.now() - parsed.timestamp < ttl) {
                return parsed.data;
            }
        }
    } catch (e) {
        // Ignore storage accessed errors (e.g. private mode, quota)
        console.warn('LocalStorage access failed:', e);
    }

    // Fetch with retry logic
    let lastError: Error | unknown;
    for (let i = 0; i <= retries; i++) {
        try {
            const response = await fetch(url, options);
            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }
            const data = await response.json();

            // Save successful response to cache
            try {
                localStorage.setItem(cacheKey, JSON.stringify({
                    data,
                    timestamp: Date.now(),
                }));
            } catch (e) {
                // Safe fail
            }

            return data;
        } catch (error: any) {
            lastError = error;
            // Don't retry if aborted by user unmount
            if (error.name === 'AbortError') {
                throw error;
            }
            // Wait before retrying (exponential backoff)
            if (i < retries) {
                await new Promise(r => setTimeout(r, Math.min(1000 * Math.pow(2, i), 5000)));
            }
        }
    }

    throw lastError;
}

export const weatherApi = {
    getAnalytics: (city: string, signal?: AbortSignal) =>
        fetchWithCache(`/api/analytics?city=${encodeURIComponent(city)}`, { signal }),

    getAlerts: (city: string, signal?: AbortSignal) =>
        fetchWithCache(`/api/alerts?city=${encodeURIComponent(city)}`, { signal }),

    getWeather: (city: string, signal?: AbortSignal) =>
        fetchWithCache(`/api/weather?city=${encodeURIComponent(city)}`, { signal }),

    getLiveFeed: (cities: string[], signal?: AbortSignal) =>
        fetchWithCache(`/api/live-feed?cities=${encodeURIComponent(cities.join(','))}`, { signal, ttl: 60_000 }),

    searchLocations: (query: string, signal?: AbortSignal) =>
        fetchWithCache(`/api/search?q=${encodeURIComponent(query)}`, { signal }),
};
