<?php

namespace App\Notifications;

use App\Models\DeliveryRoute;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Collection;

class ClientesPorVisitarNotification extends Notification
{
    public function __construct(private DeliveryRoute $route, private Collection $names) {}

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toArray($notifiable): array
    {
        $extra = $this->names->count() - 3;
        $list = $this->names->take(3)->implode(', ').($extra > 0 ? " y {$extra} más" : '');

        return [
            'company_id' => $this->route->company_id,
            'route_id' => $this->route->id,
            'title' => 'Clientes por visitar',
            'message' => "{$this->route->route_name}: {$list} podrían necesitar reposición (estimación).",
            'time' => now()->format('g:i A'),
            'url' => route('repartidor.opportunities.index', ['route' => $this->route->id], false),
            'icon' => 'MapPinIcon',
        ];
    }
}
