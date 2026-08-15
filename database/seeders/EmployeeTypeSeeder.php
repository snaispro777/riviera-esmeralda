<?php

namespace Database\Seeders;

use App\Models\EmployeeType;
use Illuminate\Database\Seeder;

class EmployeeTypeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $types = [
            1 => 'GUÍA',
            2 => 'CHOFER',
            3 => 'VENDEDOR',
        ];

        foreach ($types as $id => $name) {
            EmployeeType::firstOrCreate(
                ['id' => $id],
                ['name' => $name]
            );
        }
    }
}
