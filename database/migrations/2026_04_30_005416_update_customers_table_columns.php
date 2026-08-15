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
        Schema::table('customers', function (Blueprint $table) {
            // Renombrar email a dni
            $table->renameColumn('email', 'dni');
            // Renombrar telephone a phone (si existe)
            if (Schema::hasColumn('customers', 'telephone')) {
                $table->renameColumn('telephone', 'phone');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            // Revertir dni a email
            $table->renameColumn('dni', 'email');
            // Revertir phone a telephone (si existe)
            if (Schema::hasColumn('customers', 'phone')) {
                $table->renameColumn('phone', 'telephone');
            }
        });
    }
};
