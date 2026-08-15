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
        Schema::create('company_settings', function (Blueprint $table) {
            $table->id();
            $table->string('name')->default('RIVIERA ESMERALDA TOUR');
            $table->string('business_name')->default('RIVIERA ESMERALDA S.A.C.');
            $table->string('ruc')->default('20601234567');
            $table->string('owner_name')->default('William Daikat Shaatu');
            $table->string('business_type')->default('Servicios Turísticos y Transporte');
            $table->string('address')->default('Av. Principal S/N, Tacna - Perú');
            $table->string('phone')->default('(+51) 929 284 153');
            $table->string('secondary_phone')->nullable()->default('(052) 42-1234');
            $table->string('email')->nullable()->default('');
            $table->text('receipt_policies')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('company_settings');
    }
};
