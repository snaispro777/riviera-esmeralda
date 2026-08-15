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
        Schema::table('tours', function (Blueprint $table) {
            $table->softDeletes();
        });

        Schema::table('reservations', function (Blueprint $table) {
            $table->softDeletes();
        });

        Schema::table('reserved_seats', function (Blueprint $table) {
            $table->softDeletes();
        });

        Schema::table('reservation_items', function (Blueprint $table) {
            $table->softDeletes();
        });

        Schema::table('electronic_tickets', function (Blueprint $table) {
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tours', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });

        Schema::table('reservations', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });

        Schema::table('reserved_seats', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });

        Schema::table('reservation_items', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });

        Schema::table('electronic_tickets', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });
    }
};
