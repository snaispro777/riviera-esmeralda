<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('reserved_seats', function (Blueprint $table) {
            $table->foreignId('tour_id')->nullable()->after('reservation_id')->constrained('tours');
        });

        DB::statement('UPDATE reserved_seats SET tour_id = (SELECT reservations.tour_id FROM reservations WHERE reservations.id = reserved_seats.reservation_id)');

        Schema::table('reserved_seats', function (Blueprint $table) {
            $table->unique(['tour_id', 'floor_number', 'seat_number'], 'reserved_seats_unique_tour_floor_seat');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('reserved_seats', function (Blueprint $table) {
            $table->dropUnique('reserved_seats_unique_tour_floor_seat');
            $table->dropConstrainedForeignId('tour_id');
        });
    }
};
