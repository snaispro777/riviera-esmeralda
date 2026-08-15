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
        Schema::create('employee_types', function (Blueprint $table) {
            $table->id();
            $table->string('name');
        });

        DB::table('employee_types')->insertOrIgnore([
            ['id' => 1, 'name' => 'GUÍA'],
            ['id' => 2, 'name' => 'CHOFER'],
            ['id' => 3, 'name' => 'VENDEDOR'],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('employee_types');
    }
};
