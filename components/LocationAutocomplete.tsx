'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

// ── Types ─────────────────────────────────────────────────────────────────────
export interface LocationResult {
    id: number;
    name: string;
    region: string;
    country: string;
    lat: number;
    lon: number;
    url: string;
}

interface Props {
    /** Called when the user commits to a location (click or Enter on single result). */
    onSelect: (location: LocationResult) => void;
    /** Default text in the input */
    placeholder?: string;
    /** Override accent colour */
    accent?: string;
    /** Initial value shown in the input (uncontrolled display text) */
    initialValue?: string;
}

const DEBOUNCE_MS = 300;

// ── Component ─────────────────────────────────────────────────────────────────
export default function LocationAutocomplete({
    onSelect,
    placeholder = 'Search location…',
    accent = '#60a5fa',
    initialValue = '',
}: Props) {
    const [query, setQuery] = useState(initialValue);
    const [results, setResults] = useState<LocationResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [activeIdx, setActiveIdx] = useState(-1);
    const [error, setError] = useState('');
    const [focused, setFocused] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const abortRef = useRef<AbortController | null>(null);

    // ── Fetch suggestions ───────────────────────────────────────────────────
    const fetchSuggestions = useCallback(async (q: string) => {
        if (q.trim().length < 2) {
            setResults([]);
            setOpen(false);
            setLoading(false);
            return;
        }

        // Cancel previous in-flight request
        if (abortRef.current) abortRef.current.abort();
        abortRef.current = new AbortController();

        setLoading(true);
        setError('');

        try {
            const res = await fetch(
                `/api/search?q=${encodeURIComponent(q)}`,
                { signal: abortRef.current.signal }
            );
            const data = await res.json();

            if (!res.ok) throw new Error(data.error ?? 'Search failed');

            setResults(Array.isArray(data) ? data : []);
            setOpen(Array.isArray(data) && data.length > 0);
            setActiveIdx(-1);
        } catch (e: any) {
            if (e.name === 'AbortError') return;
            setError(e.message ?? 'Search error');
            setResults([]);
            setOpen(false);
        } finally {
            setLoading(false);
        }
    }, []);

    // ── Debounced search ────────────────────────────────────────────────────
    useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        if (!query.trim()) {
            setResults([]);
            setOpen(false);
            setLoading(false);
            return;
        }
        debounceRef.current = setTimeout(() => fetchSuggestions(query), DEBOUNCE_MS);
        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, [query, fetchSuggestions]);

    // ── Close dropdown when clicking outside ─────────────────────────────
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
                setActiveIdx(-1);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    // ── Select a result ───────────────────────────────────────────────────
    const handleSelect = (loc: LocationResult) => {
        setQuery(`${loc.name}, ${loc.country}`);
        setOpen(false);
        setResults([]);
        setActiveIdx(-1);
        onSelect(loc);
    };

    // ── Keyboard nav ──────────────────────────────────────────────────────
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!open) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIdx(i => Math.min(i + 1, results.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIdx(i => Math.max(i - 1, 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const target = activeIdx >= 0 ? results[activeIdx] : results[0];
            if (target) handleSelect(target);
        } else if (e.key === 'Escape') {
            setOpen(false);
            setActiveIdx(-1);
        }
    };

    // ── Styles ────────────────────────────────────────────────────────────
    const inputStyle: React.CSSProperties = {
        width: '100%',
        padding: '10px 40px 10px 40px',
        background: focused
            ? 'rgba(255,255,255,0.08)'
            : 'rgba(255,255,255,0.05)',
        border: `1px solid ${focused ? accent : 'rgba(255,255,255,0.12)'}`,
        borderRadius: '12px',
        color: 'var(--text-primary)',
        fontSize: '14px',
        outline: 'none',
        transition: 'border-color 0.2s, background 0.2s, box-shadow 0.2s',
        boxShadow: focused
            ? `0 0 0 3px ${accent}28`
            : 'none',
    };

    return (
        <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
            {/* Search icon */}
            <span style={{
                position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)',
                fontSize: '15px', pointerEvents: 'none', zIndex: 1,
                opacity: focused ? 1 : 0.5,
                transition: 'opacity 0.2s',
            }}>
                🔍
            </span>

            {/* Input */}
            <input
                ref={inputRef}
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={query}
                placeholder={placeholder}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => {
                    setFocused(true);
                    if (results.length > 0) setOpen(true);
                }}
                onBlur={() => setFocused(false)}
                aria-label={placeholder}
                aria-autocomplete="list"
                aria-expanded={open}
                aria-activedescendant={activeIdx >= 0 ? `loc-opt-${activeIdx}` : undefined}
                style={inputStyle}
            />

            {/* Right indicator: spinner or clear */}
            <div style={{
                position: 'absolute', right: '12px', top: '50%',
                transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: '6px',
            }}>
                {loading && <Spinner accent={accent} />}
                {!loading && query && (
                    <button
                        type="button"
                        onClick={() => { setQuery(''); setResults([]); setOpen(false); inputRef.current?.focus(); }}
                        aria-label="Clear"
                        style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: 'rgba(255,255,255,0.4)', padding: '2px', display: 'flex', alignItems: 'center',
                            transition: 'color 0.15s',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.8)')}
                        onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.4)')}
                    >
                        <ClearIcon />
                    </button>
                )}
            </div>

            {/* Error */}
            {error && (
                <p style={{
                    position: 'absolute', top: 'calc(100% + 4px)', left: 0,
                    fontSize: '12px', color: '#f87171', margin: 0,
                }}>
                    {error}
                </p>
            )}

            {/* Dropdown */}
            {open && results.length > 0 && (
                <ul
                    role="listbox"
                    aria-label="Location suggestions"
                    style={{
                        position: 'absolute',
                        top: 'calc(100% + 8px)',
                        left: 0, right: 0,
                        zIndex: 9999,
                        background: 'rgba(10,14,26,0.96)',
                        backdropFilter: 'blur(24px)',
                        WebkitBackdropFilter: 'blur(24px)',
                        border: `1px solid ${accent}33`,
                        borderRadius: '14px',
                        boxShadow: `0 16px 50px rgba(0,0,0,0.6), 0 0 0 1px ${accent}22`,
                        overflow: 'hidden',
                        listStyle: 'none',
                        margin: 0, padding: '6px',
                        maxHeight: '280px',
                        overflowY: 'auto',
                        animation: 'acDropIn 0.18s ease both',
                    }}
                >
                    <style>{`
                        @keyframes acDropIn {
                            from { opacity: 0; transform: translateY(-6px) scale(0.98); }
                            to   { opacity: 1; transform: translateY(0) scale(1); }
                        }
                        .loc-opt::-webkit-scrollbar { width: 4px; }
                        .loc-opt::-webkit-scrollbar-track { background: transparent; }
                        .loc-opt::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
                    `}</style>

                    {results.map((loc, i) => (
                        <li
                            key={loc.id}
                            id={`loc-opt-${i}`}
                            role="option"
                            aria-selected={i === activeIdx}
                            onMouseDown={() => handleSelect(loc)}
                            onMouseEnter={() => setActiveIdx(i)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '10px 12px',
                                borderRadius: '9px',
                                cursor: 'pointer',
                                background: i === activeIdx ? `${accent}1a` : 'transparent',
                                transition: 'background 0.15s',
                                userSelect: 'none',
                            }}
                        >
                            {/* Pin icon */}
                            <span style={{
                                fontSize: '16px', flexShrink: 0,
                                filter: i === activeIdx ? `drop-shadow(0 0 6px ${accent})` : 'none',
                                transition: 'filter 0.15s',
                            }}>
                                📍
                            </span>

                            <div style={{ minWidth: 0 }}>
                                {/* City name with matched chars highlighted */}
                                <p style={{
                                    margin: 0,
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    color: i === activeIdx ? accent : 'var(--text-primary)',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    transition: 'color 0.15s',
                                }}>
                                    {loc.name}
                                    {loc.region && loc.region !== loc.name && (
                                        <span style={{ fontWeight: 400, opacity: 0.6, marginLeft: '5px', fontSize: '13px' }}>
                                            {loc.region}
                                        </span>
                                    )}
                                </p>
                                <p style={{
                                    margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.35)',
                                    marginTop: '1px',
                                }}>
                                    {loc.country}
                                </p>
                            </div>

                            {/* Right arrow indicator */}
                            {i === activeIdx && (
                                <span style={{ marginLeft: 'auto', color: accent, fontSize: '12px', flexShrink: 0 }}>
                                    →
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {/* No results */}
            {open && !loading && results.length === 0 && query.length >= 2 && (
                <div style={{
                    position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0,
                    zIndex: 9999,
                    background: 'rgba(10,14,26,0.96)', backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px',
                    padding: '16px', textAlign: 'center',
                    animation: 'acDropIn 0.18s ease both',
                }}>
                    <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', margin: 0 }}>
                        No locations found for &ldquo;{query}&rdquo;
                    </p>
                </div>
            )}
        </div>
    );
}

// ── Utility components ────────────────────────────────────────────────────────
function Spinner({ accent }: { accent: string }) {
    return (
        <div style={{
            width: '14px', height: '14px', flexShrink: 0,
            border: `2px solid rgba(255,255,255,0.1)`,
            borderTopColor: accent,
            borderRadius: '50%',
            animation: 'acSpin 0.6s linear infinite',
        }}>
            <style>{`@keyframes acSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
        </div>
    );
}

function ClearIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    );
}
