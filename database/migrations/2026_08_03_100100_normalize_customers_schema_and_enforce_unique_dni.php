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
        if (Schema::hasColumn('customers', 'telephone') && ! Schema::hasColumn('customers', 'cellphone')) {
            Schema::table('customers', function (Blueprint $table) {
                $table->renameColumn('telephone', 'cellphone');
            });
        }

        if (Schema::hasColumn('customers', 'phone') && ! Schema::hasColumn('customers', 'cellphone')) {
            Schema::table('customers', function (Blueprint $table) {
                $table->renameColumn('phone', 'cellphone');
            });
        }

        if (! Schema::hasColumn('customers', 'cellphone')) {
            Schema::table('customers', function (Blueprint $table) {
                $table->string('cellphone')->nullable();
            });
        }

        $duplicates = DB::table('customers')
            ->select('dni', DB::raw('MIN(id) as keeper_id'), DB::raw('COUNT(*) as total'))
            ->whereNotNull('dni')
            ->groupBy('dni')
            ->havingRaw('COUNT(*) > 1')
            ->get();

        foreach ($duplicates as $duplicate) {
            $duplicateIds = DB::table('customers')
                ->where('dni', $duplicate->dni)
                ->where('id', '!=', $duplicate->keeper_id)
                ->pluck('id');

            if ($duplicateIds->isEmpty()) {
                continue;
            }

            DB::table('reservations')
                ->whereIn('customer_id', $duplicateIds)
                ->update(['customer_id' => $duplicate->keeper_id]);

            DB::table('customers')
                ->whereIn('id', $duplicateIds)
                ->delete();
        }

        Schema::table('customers', function (Blueprint $table) {
            $table->unique('dni', 'customers_unique_dni');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            $table->dropUnique('customers_unique_dni');
        });
    }
};
