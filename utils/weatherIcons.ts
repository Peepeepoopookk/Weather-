export const getIcon = (code: number) => {
    if ([1000].includes(code)) return '☀️';
    if ([1003, 1006, 1009].includes(code)) return '☁️';
    if ([1063, 1180, 1183, 1186, 1189, 1192, 1195].includes(code)) return '🌧️';
    if ([1066, 1114, 1210, 1213, 1219, 1222, 1225].includes(code)) return '❄️';
    if ([1087, 1273, 1276].includes(code)) return '⛈️';
    return '🌤️';
};
