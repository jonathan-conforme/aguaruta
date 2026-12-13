<?php

/*
|--------------------------------------------------------------------------
| Estimación de próxima compra
|--------------------------------------------------------------------------
| Reglas estadísticas sobre el historial de ventas. Son estimaciones:
| no indican que el cliente necesite agua con seguridad.
*/
return [
    // Días distintos con compra necesarios para estimar (3 compras = 2 intervalos).
    'min_purchases' => 3,

    // Cuántos intervalos recientes se promedian, para seguir cambios de hábito.
    'recent_intervals' => 6,

    // Historial que se analiza, en días.
    'history_days' => 365,

    // "Próximo a comprar": faltan entre 1 y estos días para la fecha estimada.
    'soon_days' => 3,

    // "Posible reposición": desde la fecha estimada hasta este margen después.
    // El margen es un porcentaje del intervalo promedio, con un mínimo en días.
    'grace_ratio' => 0.25,
    'grace_min_days' => 2,

    // Campana del repartidor: avisar desde estos días antes de la fecha estimada.
    'notify_days_before' => 1,

    // Se avisa a quienes operaron un viaje en la ruta durante estos días.
    'notify_recent_trip_days' => 30,
];
