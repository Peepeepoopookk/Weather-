import { useState, useEffect, useCallback, useRef } from 'react';
import { weatherApi } from '@/services/weatherApi';
import { WEATHER } from '@/config/constants';

type EndpointType = 'analytics' | 'alerts' | 'weather'; // Extensible

interface UseWeatherOptions {
    city?: string;
    endpoint: EndpointType;
    skip?: boolean;
}

export function useWeather<T>({ city = WEATHER.DEFAULT_CITY, endpoint, skip = false }: UseWeatherOptions) {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState<boolean>(!skip);
    const [error, setError] = useState<string | null>(null);

    // Store the abort controller reference
    const abortControllerRef = useRef<AbortController | null>(null);

    const fetchData = useCallback(async (location: string) => {
        // Abort any in-flight requests for this component instance
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        const controller = new AbortController();
        abortControllerRef.current = controller;

        setLoading(true);
        setError(null);

        try {
            let result;
            switch (endpoint) {
                case 'analytics':
                    result = await weatherApi.getAnalytics(location, controller.signal);
                    break;
                case 'alerts':
                    result = await weatherApi.getAlerts(location, controller.signal);
                    break;
                case 'weather':
                    result = await weatherApi.getWeather(location, controller.signal);
                    break;
                default:
                    throw new Error('Invalid endpoint');
            }

            setData(result as T);
        } catch (err: any) {
            // Ignore abort errors as they are intentional
            if (err.name !== 'AbortError') {
                setError(err.message || 'An error occurred while fetching weather data');
            }
        } finally {
            // Only set loading to false if we haven't started a new request
            if (abortControllerRef.current === controller) {
                setLoading(false);
            }
        }
    }, [endpoint]);

    useEffect(() => {
        if (!skip) {
            fetchData(city);
        }

        // Cleanup function cancels in-flight requests on unmount
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [city, skip, fetchData]);

    return { data, loading, error, refetch: () => fetchData(city) };
}
