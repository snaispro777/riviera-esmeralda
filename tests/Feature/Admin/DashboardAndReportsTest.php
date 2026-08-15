<?php

use App\Models\ElectronicTicket;
use App\Models\Employee;
use App\Models\EmployeeType;
use App\Models\Reservation;
use App\Models\ReservedSeat;
use App\Models\Tour;
use App\Models\User;
use Carbon\Carbon;
use Inertia\Testing\AssertableInertia as Assert;

test('unauthenticated users cannot access dashboard, calendar or reports', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
    $this->get(route('calendar'))->assertRedirect(route('login'));
    $this->get(route('reports'))->assertRedirect(route('login'));
});

test('admin can view dashboard metrics, today tours, month metrics and sellers performance', function () {
    $admin = User::factory()->create();

    $today = Carbon::today('America/Lima');
    $tour = Tour::create([
        'date' => $today->toDateString(),
        'departure_time' => '08:00:00',
    ]);

    $sellerType = EmployeeType::firstOrCreate(['id' => 3], ['name' => 'Seller']);
    $seller = Employee::create([
        'first_name' => 'Patricia',
        'last_name' => 'Vidal',
        'dni' => '33221100',
        'email' => 'patricia@riviera.com',
        'cellphone' => '933221100',
        'employee_type_id' => $sellerType->id,
    ]);

    $res = Reservation::create([
        'customer_first_name' => 'Cliente',
        'customer_last_name' => 'Hoy',
        'customer_dni' => '88889999',
        'customer_phone' => '988889999',
        'tour_id' => $tour->id,
        'seller_id' => $seller->id,
        'total_selling_price' => 300.00,
    ]);

    ReservedSeat::create([
        'reservation_id' => $res->id,
        'tour_id' => $tour->id,
        'floor_number' => '1',
        'seat_number' => '1',
    ]);

    $response = $this->actingAs($admin)->get(route('dashboard'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->has('todayTours', 1)
            ->has('todayMetrics', fn (Assert $metrics) => $metrics
                ->where('totalRevenue', 300)
                ->where('totalReservedSeats', 1)
                ->etc()
            )
            ->has('monthMetrics')
            ->has('sellersPerformance')
            ->where('serverDate', $today->toDateString())
        );
});

test('admin can view calendar with scheduled tours and holidays', function () {
    $admin = User::factory()->create();

    Tour::create(['date' => '2026-08-10', 'departure_time' => '08:00:00']);
    Tour::create(['date' => '2026-08-15', 'departure_time' => '09:00:00']);

    $response = $this->actingAs($admin)->get(route('calendar'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('calendar/calendar')
            ->has('tours', 2)
            ->has('holidays')
        );
});

test('admin can view analytics reports with monthly breakdown and operational rankings', function () {
    $admin = User::factory()->create();

    $guiderType = EmployeeType::firstOrCreate(['id' => 1], ['name' => 'Guider']);
    $driverType = EmployeeType::firstOrCreate(['id' => 2], ['name' => 'Driver']);
    $sellerType = EmployeeType::firstOrCreate(['id' => 3], ['name' => 'Seller']);

    $driver = Employee::create([
        'first_name' => 'Chofer',
        'last_name' => 'Uno',
        'dni' => '11001100',
        'email' => 'driver1@riviera.com',
        'cellphone' => '911001100',
        'employee_type_id' => $driverType->id,
    ]);

    $guider = Employee::create([
        'first_name' => 'Guia',
        'last_name' => 'Uno',
        'dni' => '22002200',
        'email' => 'guider1@riviera.com',
        'cellphone' => '922002200',
        'employee_type_id' => $guiderType->id,
    ]);

    $seller = Employee::create([
        'first_name' => 'Vendedor',
        'last_name' => 'Uno',
        'dni' => '33003300',
        'email' => 'seller1@riviera.com',
        'cellphone' => '933003300',
        'employee_type_id' => $sellerType->id,
    ]);

    $tour = Tour::create([
        'date' => now()->format('Y-m-d'),
        'departure_time' => '08:00:00',
        'driver_id' => $driver->id,
        'guider_id' => $guider->id,
    ]);

    $reservation = Reservation::create([
        'customer_first_name' => 'Cliente',
        'customer_last_name' => 'Frecuente',
        'customer_dni' => '77112233',
        'customer_phone' => '977112233',
        'tour_id' => $tour->id,
        'seller_id' => $seller->id,
        'total_selling_price' => 500.00,
    ]);

    ElectronicTicket::create([
        'reservation_id' => $reservation->id,
        'series' => 'B001',
        'number' => '00000099',
        'total_amount' => 500.00,
        'issued_at' => now(),
        'status' => 'ISSUED',
    ]);

    $response = $this->actingAs($admin)->get(route('reports'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('reports/reports')
            ->has('periodLabel')
            ->has('kpis')
            ->has('monthlyRevenue')
            ->has('sellersRanking')
            ->has('driversRanking')
            ->has('guidersRanking')
            ->has('topCustomers')
        );
});
