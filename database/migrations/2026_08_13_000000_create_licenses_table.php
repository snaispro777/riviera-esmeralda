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
        Schema::create('licenses', function (Blueprint $table) {
            $table->id();
            $table->string('installation_id')->index();
            $table->string('license_id')->index();
            $table->string('client_id');
            $table->unsignedInteger('sequence');
            $table->dateTime('issued_at');
            $table->dateTime('starts_at');
            $table->dateTime('expires_at');
            $table->text('license_code');
            $table->dateTime('activated_at');
            $table->dateTime('last_validated_at')->nullable();
            $table->string('status')->default('active');
            $table->timestamps();

            $table->unique(['installation_id', 'sequence'], 'uniq_installation_seq');
        });

        Schema::create('license_audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('installation_id')->index();
            $table->string('event_type');
            $table->json('details')->nullable();
            $table->string('ip_address')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('license_clock_states', function (Blueprint $table) {
            $table->id();
            $table->string('installation_id')->unique();
            $table->dateTime('last_trusted_time');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('license_clock_states');
        Schema::dropIfExists('license_audit_logs');
        Schema::dropIfExists('licenses');
    }
};
