import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import CustomerCard from './CustomerCard';
import { STATUS } from './shared';

const ECUADOR = [-1.8, -79.2];

// "Hoy" incluye a quienes ya pasaron su fecha estimada pero siguen dentro del margen
const visitsOn = (day) => (c) => {
    if (day === 'semana') return c.status === 'reposicion' || (c.days_until_next > 0 && c.days_until_next <= 6);
    if (day === 0) return c.status === 'reposicion' || c.days_until_next === 0;
    return c.days_until_next === day;
};

const dayLabel = (offset) => {
    if (offset === 0) return 'Hoy';
    if (offset === 1) return 'Mañana';
    const date = new Date();
    date.setDate(date.getDate() + offset);
    const label = date.toLocaleDateString('es-EC', { weekday: 'short', day: 'numeric' });
    return label.charAt(0).toUpperCase() + label.slice(1);
};

export default function VisitMap({ customers, activeTripId }) {
    const [day, setDay] = useState(0);
    const [selected, setSelected] = useState(null);
    const container = useRef(null);
    const map = useRef(null);
    const markers = useRef(null);

    const visits = customers.filter(visitsOn(day)).sort((a, b) => (a.days_until_next ?? 0) - (b.days_until_next ?? 0));
    const missing = visits.filter((c) => c.latitude == null).length;
    // Solo se redibuja si cambian los puntos
    const points = JSON.stringify(visits.map((c) => [c.id, c.latitude, c.longitude, c.status]));

    useEffect(() => {
        map.current = L.map(container.current).setView(ECUADOR, 7);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap',
        }).addTo(map.current);
        markers.current = L.layerGroup().addTo(map.current);
        return () => map.current.remove();
    }, []);

    useEffect(() => {
        markers.current.clearLayers();
        const bounds = [];
        visits.forEach((customer, index) => {
            if (customer.latitude == null) return;
            const position = [customer.latitude, customer.longitude];
            bounds.push(position);
            L.marker(position, {
                title: customer.name,
                icon: L.divIcon({
                    className: '',
                    iconSize: [32, 32],
                    iconAnchor: [16, 16],
                    html: `<span style="display:flex;width:32px;height:32px;align-items:center;justify-content:center;border-radius:9999px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);background:${STATUS[customer.status].color};color:#fff;font-weight:700">${index + 1}</span>`,
                }),
            })
                .on('click', () => {
                    setSelected(customer.id);
                    document.getElementById(`customer-${customer.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                })
                .addTo(markers.current);
        });
        if (bounds.length) map.current.fitBounds(bounds, { padding: [30, 30], maxZoom: 16 });
    }, [points]);

    const chip = (value, label) => (
        <button
            key={value}
            type="button"
            aria-pressed={day === value}
            onClick={() => { setDay(value); setSelected(null); }}
            className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                day === value ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-200 bg-white text-gray-600'
            }`}
        >
            {label} ({customers.filter(visitsOn(value)).length})
        </button>
    );

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
                {[0, 1, 2, 3, 4, 5, 6].map((offset) => chip(offset, dayLabel(offset)))}
                {chip('semana', 'Toda la semana')}
            </div>

            {/* isolate: las capas del mapa no tapan el menú ni las ventanas */}
            <div ref={container} className="isolate h-[55vh] min-h-[320px] w-full overflow-hidden rounded-2xl border border-gray-200" />

            {missing > 0 && (
                <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                    {missing === 1 ? '1 cliente no tiene ubicación y no aparece' : `${missing} clientes no tienen ubicación y no aparecen`} en el mapa.
                    Guárdala cuando lo visites.
                </p>
            )}

            {visits.length === 0 && (
                <p className="rounded-2xl bg-white p-6 text-center text-sm text-gray-500">No hay visitas estimadas.</p>
            )}

            <div className="grid gap-3 lg:grid-cols-2">
                {visits.map((customer, index) => (
                    <CustomerCard
                        key={customer.id}
                        customer={customer}
                        activeTripId={activeTripId}
                        number={index + 1}
                        highlighted={selected === customer.id}
                    />
                ))}
            </div>
        </div>
    );
}
