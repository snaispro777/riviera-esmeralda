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
        Schema::create('tours', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->dateTime('departure_time');
            $table->dateTime('arrival_time')->nullable();
            $table->string('duration')->nullable();
            $table->unsignedInteger('total_passengers')->nullable();
            $table->float('total_amount_raised')->nullable();
            $table->unsignedBigInteger('driver_id')->nullable();
            $table->unsignedBigInteger('guider_id')->nullable();
            $table->foreign('driver_id')->references('id')->on('employees')->onDelete('cascade');
            $table->foreign('guider_id')->references('id')->on('employees')->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tours');
    }
};
