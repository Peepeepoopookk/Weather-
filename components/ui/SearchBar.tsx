'use client';

import { useState, useRef, useEffect } from 'react';

interface SearchBarProps {
    placeholder?: string;
    value?: string;
    onChange?: (v: string) => void;
    onSearch?: (v: string) => void;
    isLoading?: boolean;
    error?: string | null;
    children?: React.ReactNode;
}

export default function SearchBar({
    placeholder = 'Search city or region…',
    value,
    onChange,
    onSearch,
    isLoading = false,
    error = null,
    children,
}: SearchBarProps) {
    const [focused, setFocused] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && onSearch) {
            onSearch((e.target as HTMLInputElement).value);
        }
    };

    const inputClass = [
        'search-bar',
        error ? 'search-bar--error' : '',
    ].filter(Boolean).join(' ');

    return (
        <div style={{ position: 'relative', width: '100%' }} role="search" aria-expanded={focused} aria-haspopup="listbox">
            {/* Search icon */}
            <div
                style={{
                    position: 'absolute',
                    left: '16px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                    zIndex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    color: focused ? 'var(--accent-blue)' : 'var(--text-muted)',
                    transition: 'color var(--transition-base)',
                }}
            >
                <SearchIcon />
            </div>

            <input
                ref={inputRef}
                type="text"
                className={inputClass}
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange?.(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                aria-label={placeholder}
                aria-busy={isLoading}
                aria-controls="search-results"
                autoComplete="off"
            />

            {/* Right side: spinner or clear */}
            <div
                style={{
                    position: 'absolute',
                    right: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                }}
            >
                {isLoading && <Spinner />}
                {!isLoading && value && (
                    <button
                        type="button"
                        onClick={() => onChange?.('')}
                        aria-label="Clear search"
                        style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                            padding: '2px',
                            display: 'flex',
                            alignItems: 'center',
                            transition: 'color var(--transition-base)',
                        }}
                    >
                        <ClearIcon />
                    </button>
                )}
            </div>

            {/* Error message */}
            {error && (
                <p
                    style={{
                        position: 'absolute',
                        top: 'calc(100% + 6px)',
                        left: 0,
                        fontSize: '12px',
                        color: '#ef4444',
                        animation: 'fadeIn 150ms ease both',
                    }}
                    role="alert"
                >
                    {error}
                </p>
            )}

            {/* Dropdown results slot */}
            {focused && children && (
                <div id="search-results" role="listbox" className="search-dropdown animate-fade-in">
                    {children}
                </div>
            )}
        </div>
    );
}

function SearchIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
    );
}

function ClearIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    );
}

function Spinner() {
    return (
        <div
            style={{
                width: '16px',
                height: '16px',
                border: '2px solid var(--glass-border)',
                borderTopColor: 'var(--accent-blue)',
                borderRadius: '50%',
                animation: 'spin 600ms linear infinite',
            }}
        />
    );
}
