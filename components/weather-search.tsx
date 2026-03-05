'use client';

import { useState } from 'react';
import SearchBar from '@/components/ui/SearchBar';
import { useCity } from '@/context/CityContext';

interface WeatherSearchProps {
    initialError?: string | null;
}

export function WeatherSearch({ initialError }: WeatherSearchProps) {
    const { city, setCity } = useCity();
    const [value, setValue] = useState('');

    const handleSearch = (query: string) => {
        if (!query.trim()) return;
        setCity(query);
        setValue(''); // Clear search bar after submit
    };

    return (
        <SearchBar
            value={value}
            onChange={setValue}
            onSearch={handleSearch}
            placeholder={`Search city (current: ${city})...`}
            error={initialError}
        />
    );
}
