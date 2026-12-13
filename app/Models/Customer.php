<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Traits\BelongsToCompany;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Customer extends Model
{
    use BelongsToCompany, HasFactory;
        protected $fillable = [
        'company_id',
        'customer_category_id',
        'delivery_route_id',
        'name',
        'phone',
        'address',
        'bottle_debt',
        'identification',
        'created_by',
        'registered_trip_id',
        'latitude',
        'longitude',
    ];

    protected $casts = [
        'latitude' => 'float',
        'longitude' => 'float',
    ];

    public function category()
    {
        return $this->belongsTo(CustomerCategory::class, 'customer_category_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function registeredTrip()
    {
        return $this->belongsTo(Trip::class, 'registered_trip_id');
    }

    public function deliveryRoute()
    {
        return $this->belongsTo(DeliveryRoute::class);
    }
}
