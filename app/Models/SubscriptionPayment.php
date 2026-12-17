<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SubscriptionPayment extends Model
{
    protected $fillable = [
        'company_id',
        'renewed_by',
        'plan',
        'amount',
        'payment_method',
        'reference',
        'days_added',
        'previous_ends_at',
        'new_ends_at',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'previous_ends_at' => 'date',
        'new_ends_at' => 'date',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function renewedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'renewed_by');
    }
}
