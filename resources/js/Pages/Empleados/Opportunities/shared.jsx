export const STATUS = {
    reposicion: { label: 'Posible reposición', badge: 'bg-orange-100 text-orange-800', color: '#ea580c' },
    proximo: { label: 'Próximo a comprar', badge: 'bg-blue-100 text-blue-800', color: '#2563eb' },
    vencida: { label: 'Estimación vencida', badge: 'bg-red-100 text-red-800', color: '#dc2626' },
    al_dia: { label: 'Al día', badge: 'bg-green-100 text-green-800', color: '#16a34a' },
    insuficiente: { label: 'Sin historial', badge: 'bg-gray-100 text-gray-600', color: '#6b7280' },
};

export const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('es-EC', { weekday: 'short', day: 'numeric', month: 'short' });

export const daysText = (days) => `${days} ${Math.abs(days) === 1 ? 'día' : 'días'}`;

export const when = (days) => {
    if (days === 0) return 'hoy';
    return days > 0 ? `en ${daysText(days)}` : `hace ${daysText(-days)}`;
};
