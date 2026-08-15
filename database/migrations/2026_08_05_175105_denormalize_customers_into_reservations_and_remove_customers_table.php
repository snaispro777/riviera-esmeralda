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
            $table->string('customer_first_name')->nullable()->after('id');
            $table->string('customer_last_name')->nullable()->after('customer_first_name');
            $table->string('customer_dni')->nullable()->after('customer_last_name');
            $table->string('customer_phone')->nullable()->after('customer_dni');
        });

        if (Schema::hasTable('customers') && Schema::hasColumn('reservations', 'customer_id')) {
            $reservations = DB::table('reservations')
                ->join('customers', 'reservations.customer_id', '=', 'customers.id')
                ->select('reservations.id', 'customers.first_name', 'customers.last_name', 'customers.dni', 'customers.cellphone')
                ->get();

            foreach ($reservations as $reservation) {
                DB::table('reservations')
                    ->where('id', $reservation->id)
                    ->update([
                        'customer_first_name' => $reservation->first_name,
                        'customer_last_name' => $reservation->last_name,
                        'customer_dni' => $reservation->dni,
                        'customer_phone' => $reservation->cellphone,
                    ]);
            }

            Schema::table('reservations', function (Blueprint $table) {
                $table->dropForeign(['customer_id']);
                $table->dropColumn('customer_id');
            });
        }

        Schema::dropIfExists('customers');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::create('customers', function (Blueprint $table) {
            $table->id();
            $table->string('first_name');
            $table->string('last_name');
            $table->string('dni')->unique();
            $table->string('cellphone')->nullable();
            $table->timestamps();
        });

        Schema::table('reservations', function (Blueprint $table) {
            $table->foreignId('customer_id')->nullable()->after('id')->constrained('customers')->onDelete('cascade');
        });

        // Intentar restaurar datos a la tabla customers (esto es imperfecto por la desnormalización, pero ayuda al rollback)
        $reservations = DB::table('reservations')->get();
        foreach ($reservations as $res) {
            if ($res->customer_dni) {
                $customerId = DB::table('customers')->insertGetId([
                    'first_name' => $res->customer_first_name,
                    'last_name' => $res->customer_last_name,
                    'dni' => $res->customer_dni,
                    'cellphone' => $res->customer_phone,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                DB::table('reservations')->where('id', $res->id)->update(['customer_id' => $customerId]);
            }
        }

        Schema::table('reservations', function (Blueprint $table) {
            $table->dropColumn(['customer_first_name', 'customer_last_name', 'customer_dni', 'customer_phone']);
        });
    }
};
