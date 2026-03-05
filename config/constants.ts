export const COLORS = {
    BACKGROUND: {
        VOID: '#050810',
        DEEP: '#080d1a',
        PANEL: '#060914',
    },
    BRAND: {
        AMBER: '#e8b84b',
        ICE: '#a8d8f0',
        ROSE: '#e87d6a',
        SAGE: '#7db89a',
        VIOLET: '#b89af5',
    },
    TEXT: {
        PRIMARY: 'rgba(255, 255, 255, 0.92)',
        SECONDARY: 'rgba(255, 255, 255, 0.45)',
        TERTIARY: 'rgba(255, 255, 255, 0.25)',
    },
    GLASS: {
        BASE: 'rgba(255, 255, 255, 0.04)',
        MID: 'rgba(255, 255, 255, 0.07)',
        HIGH: 'rgba(255, 255, 255, 0.11)',
        BORDER: 'rgba(255, 255, 255, 0.10)',
        BORDER_BRIGHT: 'rgba(255, 255, 255, 0.18)',
    }
} as const;

export const BREAKPOINTS = {
    MOBILE: 480,
    TABLET: 768,
    DESKTOP_SM: 1024,
    DESKTOP_MD: 1280,
    DESKTOP_LG: 1440,
} as const;

export const TYPOGRAPHY = {
    FONT_DISPLAY: "'Nunito', sans-serif",
    FONT_UI: "'Quicksand', sans-serif",
    FONT_SERIF: "'Cormorant Garamond', serif",
} as const;

export const UI = {
    SEARCH_DEBOUNCE_MS: 300,
    API_CACHE_TTL_MS: 10 * 60 * 1000, // 10 minutes
    API_MAX_RETRIES: 2,
} as const;

export const WEATHER = {
    DEFAULT_CITY: 'London',
    LIVE_FEED_REFRESH_MS: 60 * 1000,
    CONDITIONS: {
        CLEAR: 1000,
        CLOUDS: [1003, 1006, 1009],
        RAIN: [1063, 1180, 1183, 1186, 1189, 1192, 1195],
        SNOW: [1066, 1114, 1210, 1213, 1219, 1222, 1225],
        STORM: [1087, 1273, 1276],
    }
} as const;
