<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('companies', function (Blueprint $table) {
            $table->string('city')->nullable()->after('address');
            $table->boolean('is_trial')->default(false)->after('subscription_ends_at');
            $table->timestamp('trial_starts_at')->nullable()->after('is_trial');
            $table->timestamp('trial_ends_at')->nullable()->after('trial_starts_at');
            $table->unsignedTinyInteger('onboarding_step')->default(1)->after('trial_ends_at');
            $table->timestamp('onboarding_completed_at')->nullable()->after('onboarding_step');
        });

        Schema::table('users', function (Blueprint $table) {
            // Permitir company_id nulo únicamente entre el Paso 1 (Registro) y Paso 2 (Alta de empresa)
            $table->foreignId('company_id')->nullable()->change();
            $table->string('google_id')->nullable()->unique()->after('email');
            $table->string('avatar')->nullable()->after('google_id');
            $table->string('activation_token', 100)->nullable()->unique()->after('remember_token');
            $table->timestamp('activation_expires_at')->nullable()->after('activation_token');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['google_id']);
            $table->dropUnique(['activation_token']);
            $table->dropColumn(['google_id', 'avatar', 'activation_token', 'activation_expires_at']);
        });

        Schema::table('companies', function (Blueprint $table) {
            $table->dropColumn([
                'city',
                'is_trial',
                'trial_starts_at',
                'trial_ends_at',
                'onboarding_step',
                'onboarding_completed_at',
            ]);
        });
    }
};
