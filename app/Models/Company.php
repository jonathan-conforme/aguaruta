<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Company extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'ruc_number',
        'phone',
        'whatsapp_number',
        'email',
        'address',
        'city',
        'is_active',
        'logo',
        'plan',
        'subscription_ends_at',
        'is_trial',
        'trial_starts_at',
        'trial_ends_at',
        'onboarding_step',
        'onboarding_completed_at',
        'sri_environment',
        'sri_establishment',
        'sri_emission_point',
        'sri_accounting_obliged',
        'sri_rimpe_type',
    ];

    protected $appends = ['logo_url'];

    public function getLogoUrlAttribute(): ?string
    {
        return $this->logo ? Storage::url($this->logo) : null;
    }

    protected $casts = [
        'is_active' => 'boolean',
        'is_trial' => 'boolean',
        'subscription_ends_at' => 'date',
        'trial_starts_at' => 'datetime',
        'trial_ends_at' => 'datetime',
        'onboarding_completed_at' => 'datetime',
        'onboarding_step' => 'integer',
        'sri_accounting_obliged' => 'boolean',
    ];

    public function users()
    {
        return $this->hasMany(User::class);
    }

    public function employees()
    {
        return $this->hasMany(Employee::class);
    }

    public function products()
    {
        return $this->hasMany(Product::class);
    }

    public function hasCompletedOnboarding(): bool
    {
        return ! is_null($this->onboarding_completed_at);
    }

    public function isOnActiveTrial(): bool
    {
        return $this->is_trial && $this->trial_ends_at && $this->trial_ends_at->isFuture();
    }

    public function planConfig()
    {
        return config("plans.{$this->plan}");
    }

    public function getLimit($key)
    {
        return $this->planConfig()['limits'][$key] ?? null;
    }

    public function hasModule($module): bool
    {
        return $this->planConfig()['modules'][$module] ?? false;
    }
}