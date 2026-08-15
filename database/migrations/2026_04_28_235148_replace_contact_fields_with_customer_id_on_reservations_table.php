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
        Schema::table('reservations', function (Blueprint $table) {
            // Agregar la columna customer_id antes de eliminar las antiguas
            $table->foreignId('customer_id')->constrained('customers')->onDelete('cascade');

            // Eliminar las columnas antiguas
            $table->dropColumn([
                'firstname_main_contact',
                'lastname_main_contact',
                'dni_main_contact',
                'telephone_main_contact',
            ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('reservations', function (Blueprint $table) {
            // Restaurar las columnas antiguas
            $table->string('firstname_main_contact');
            $table->string('lastname_main_contact');
            $table->string('dni_main_contact');
            $table->string('telephone_main_contact');

            // Eliminar la columna customer_id
            $table->dropForeignIdFor('customers');
        });
    }
};
