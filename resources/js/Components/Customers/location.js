/** Ubicación actual del dispositivo. El navegador solo la permite en HTTPS o en localhost. */
export function currentPosition() {
    return new Promise((resolve, reject) => {
        if (!window.isSecureContext || !navigator.geolocation) {
            reject(new Error('El GPS solo funciona con HTTPS o en localhost. Pega un enlace de Google Maps.'));
            return;
        }
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => resolve([Number(coords.latitude.toFixed(7)), Number(coords.longitude.toFixed(7))]),
            (error) =>
                reject(new Error(error.code === 1 ? 'Permite el acceso a la ubicación en el navegador.' : 'No se pudo obtener la ubicación.')),
            { enableHighAccuracy: true, timeout: 15000 }
        );
    });
}

/** Acepta "lat, lng" o un enlace largo de Google Maps. */
export function parseLocation(text) {
    let value;
    try {
        value = decodeURIComponent(text.trim());
    } catch {
        return null;
    }
    const number = '(-?\\d{1,3}\\.\\d+)';
    const match = [
        `!3d${number}!4d${number}`, // punto marcado
        `[?&](?:q|query|destination|ll)=${number},\\s*\\+?${number}`,
        `@${number},${number}`, // centro del mapa
        `^${number}\\s*,\\s*${number}$`,
    ]
        .map((pattern) => value.match(new RegExp(pattern)))
        .find(Boolean);

    if (!match) return null;
    const [lat, lng] = [Number(match[1]), Number(match[2])];
    return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : null;
}
