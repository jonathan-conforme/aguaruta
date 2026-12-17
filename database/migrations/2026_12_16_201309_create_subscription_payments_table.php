<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('subscription_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->cascadeOnDelete();
            $table->foreignId('renewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('plan');
            $table->decimal('amount', 10, 2);
            $table->string('payment_method')->default('transferencia'); // transferencia, deposito, efectivo, otro
            $table->string('reference')->nullable(); // Nro. de comprobante
            $table->integer('days_added')->default(30);
            $table->date('previous_ends_at')->nullable();
            $table->date('new_ends_at');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subscription_payments');
    }
};
