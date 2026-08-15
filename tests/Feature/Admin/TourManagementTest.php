<?php

use App\Models\Employee;
use App\Models\EmployeeType;
use App\Models\Tour;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('unauthenticated users cannot access tour management endpoints', function () {
    $tour = Tour::create([
        'date' => '2026-09-15',
        'departure_time' => '08:00:00',
    ]);

    $this->get(route('tours'))->assertRedirect(route('login'));
    $this->post(route('tours.store'), ['date' => '2026-09-15', 'departure_time' => '08:00'])->assertRedirect(route('login'));
    $this->get(route('tours.edit', $tour))->assertRedirect(route('login'));
    $this->put(route('tours.update', $tour), [])->assertRedirect(route('login'));
    $this->delete(route('tours.destroy', $tour))->assertRedirect(route('login'));
});

test('admin can view tours list with pagination', function () {
    $admin = User::factory()->create();

    Tour::create(['date' => '2026-09-10', 'departure_time' => '08:00:00']);
    Tour::create(['date' => '2026-09-11', 'departure_time' => '09:00:00']);
    Tour::create(['date' => '2026-09-12', 'departure_time' => '10:00:00']);

    $response = $this->actingAs($admin)->get(route('tours', ['per_page' => 2, 'page' => 1]));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tours/tours')
            ->has('tours', 2)
            ->has('pagination', fn (Assert $pagination) => $pagination
                ->where('currentPage', 1)
                ->where('perPage', 2)
                ->where('total', 3)
                ->where('lastPage', 2)
                ->etc()
            )
        );
});

test('admin can create a new tour and is redirected to edit page', function () {
    $admin = User::factory()->create();

    $response = $this->actingAs($admin)->post(route('tours.store'), [
        'date' => '2026-10-01',
        'departure_time' => '08:30:00',
    ]);

    $this->assertDatabaseHas('tours', [
        'date' => '2026-10-01',
        'departure_time' => '08:30:00',
        'driver_id' => null,
        'guider_id' => null,
    ]);

    $tour = Tour::firstWhere('date', '2026-10-01');

    $response->assertRedirect(route('tours.edit', $tour->id))
        ->assertSessionHas('notification', [
            'type' => 'success',
            'message' => 'Tour creado exitosamente!',
        ]);
});

test('admin can view tour edit page with drivers, guiders, and sellers data', function () {
    $admin = User::factory()->create();

    $guiderType = EmployeeType::where('id', 1)->first() ?? EmployeeType::forceCreate(['id' => 1, 'name' => 'Guider']);
    $driverType = EmployeeType::where('id', 2)->first() ?? EmployeeType::forceCreate(['id' => 2, 'name' => 'Driver']);
    $sellerType = EmployeeType::where('id', 3)->first() ?? EmployeeType::forceCreate(['id' => 3, 'name' => 'Seller']);

    $driver = Employee::create([
        'first_name' => 'Carlos',
        'last_name' => 'Mendoza',
        'dni' => '10000001',
        'email' => 'driver@riviera.com',
        'cellphone' => '999888777',
        'employee_type_id' => $driverType->id,
    ]);

    $guider = Employee::create([
        'first_name' => 'Laura',
        'last_name' => 'Gomez',
        'dni' => '10000002',
        'email' => 'guider@riviera.com',
        'cellphone' => '999888776',
        'employee_type_id' => $guiderType->id,
    ]);

    $seller = Employee::create([
        'first_name' => 'Pedro',
        'last_name' => 'Rojas',
        'dni' => '10000003',
        'email' => 'seller@riviera.com',
        'cellphone' => '999888775',
        'employee_type_id' => $sellerType->id,
    ]);

    $tour = Tour::create([
        'date' => '2026-10-05',
        'departure_time' => '07:30:00',
    ]);

    $response = $this->actingAs($admin)->get(route('tours.edit', $tour));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tours/tours.edit', false)
            ->has('tour')
            ->has('drivers', 1)
            ->has('guiders', 1)
            ->has('sellers', 1)
        );
});

test('admin can update tour information with staff assignments and arrival times', function () {
    $admin = User::factory()->create();
    $guiderType = EmployeeType::where('id', 1)->first() ?? EmployeeType::forceCreate(['id' => 1, 'name' => 'Guider']);
    $driverType = EmployeeType::where('id', 2)->first() ?? EmployeeType::forceCreate(['id' => 2, 'name' => 'Driver']);

    $driver = Employee::create([
        'first_name' => 'Carlos',
        'last_name' => 'Mendoza',
        'dni' => '10000001',
        'email' => 'driver@riviera.com',
        'cellphone' => '999888777',
        'employee_type_id' => $driverType->id,
    ]);

    $guider = Employee::create([
        'first_name' => 'Laura',
        'last_name' => 'Gomez',
        'dni' => '10000002',
        'email' => 'guider@riviera.com',
        'cellphone' => '999888776',
        'employee_type_id' => $guiderType->id,
    ]);

    $tour = Tour::create([
        'date' => '2026-10-15',
        'departure_time' => '08:00:00',
    ]);

    $response = $this->actingAs($admin)->put(route('tours.update', $tour), [
        'date' => '2026-10-15',
        'departureTime' => '08:00:00',
        'arrivalTime' => '18:30:00',
        'driver' => ['id' => $driver->id],
        'guider' => ['id' => $guider->id],
    ]);

    $response->assertRedirect(route('tours.edit', $tour->id));

    $this->assertDatabaseHas('tours', [
        'id' => $tour->id,
        'arrival_time' => '18:30:00',
        'driver_id' => $driver->id,
        'guider_id' => $guider->id,
    ]);
});

test('admin can delete a tour', function () {
    $admin = User::factory()->create();

    $tour = Tour::create([
        'date' => '2026-10-20',
        'departure_time' => '08:00:00',
    ]);

    $response = $this->actingAs($admin)->delete(route('tours.destroy', $tour));

    $response->assertRedirect(route('tours'))
        ->assertSessionHas('notification', [
            'type' => 'success',
            'message' => 'Salida eliminada exitosamente.',
        ]);

    $this->assertSoftDeleted('tours', ['id' => $tour->id]);
});

test('admin can view tour commissions page with retention and earnings calculations', function () {
    $admin = User::factory()->create();
    $sellerType = EmployeeType::firstOrCreate(['id' => 3], ['name' => 'Seller']);

    $seller = Employee::create([
        'first_name' => 'Pedro',
        'last_name' => 'Rojas',
        'dni' => '10000003',
        'email' => 'seller@riviera.com',
        'cellphone' => '999888775',
        'employee_type_id' => $sellerType->id,
        'company_retention' => 15.00,
    ]);

    $tour = Tour::create([
        'date' => '2026-10-05',
        'departure_time' => '07:30:00',
    ]);

    // Reservation with 4 seats @ S/ 30.00 each = S/ 120.00 total
    // Retention = 4 * 15 = 60.00, Seller Earnings = 120 - 60 = 60.00
    $reservation = \App\Models\Reservation::create([
        'customer_first_name' => 'Juan',
        'customer_last_name' => 'Perez',
        'customer_dni' => '44445555',
        'customer_phone' => '999888777',
        'tour_id' => $tour->id,
        'seller_id' => $seller->id,
        'total_selling_price' => 120.00,
    ]);

    for ($i = 1; $i <= 4; $i++) {
        \App\Models\ReservedSeat::create([
            'tour_id' => $tour->id,
            'reservation_id' => $reservation->id,
            'floor_number' => 1,
            'seat_number' => $i,
        ]);
    }

    $response = $this->actingAs($admin)->get(route('tours.commissions', $tour));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tours/commissions')
            ->has('tour')
            ->where('summary.totalReservations', 1)
            ->where('summary.totalSeatsSold', 4)
            ->where('summary.totalRevenue', 120)
            ->where('summary.totalCompanyRetention', 60)
            ->where('summary.totalSellersNetEarnings', 60)
            ->has('sellerBreakdown', 1)
            ->where('sellerBreakdown.0.sellerName', 'Pedro Rojas')
            ->where('sellerBreakdown.0.totalSeatsSold', 4)
            ->where('sellerBreakdown.0.totalRevenue', 120)
            ->where('sellerBreakdown.0.totalCompanyRetention', 60)
            ->where('sellerBreakdown.0.totalSellerEarnings', 60)
        );
});

test('seller commissions and company retention are calculated generically according to configured retention', function () {
    $admin = User::factory()->create();
    $sellerType = EmployeeType::firstOrCreate(['id' => 3], ['name' => 'Seller']);

    $seller1 = Employee::create([
        'first_name' => 'Carlos',
        'last_name' => 'Gomez',
        'dni' => '10000099',
        'email' => 'carlos@riviera.com',
        'cellphone' => '999888771',
        'employee_type_id' => $sellerType->id,
        'company_retention' => 15.00, // Retention 15
    ]);

    $seller2 = Employee::create([
        'first_name' => 'Lucia',
        'last_name' => 'Mendez',
        'dni' => '10000098',
        'email' => 'lucia@riviera.com',
        'cellphone' => '999888772',
        'employee_type_id' => $sellerType->id,
        'company_retention' => 20.00, // Retention 20
    ]);

    $tour = Tour::create([
        'date' => '2026-10-10',
        'departure_time' => '09:00:00',
    ]);

    // Seller 1 sells 2 seats @ S/ 20.00 = S/ 40.00 (Retention 15/seat => Company: 30, Seller: 10)
    $reservation1 = \App\Models\Reservation::create([
        'customer_first_name' => 'Maria',
        'customer_last_name' => 'Soto',
        'customer_dni' => '44445511',
        'customer_phone' => '999888771',
        'tour_id' => $tour->id,
        'seller_id' => $seller1->id,
        'total_selling_price' => 40.00,
    ]);

    for ($i = 1; $i <= 2; $i++) {
        \App\Models\ReservedSeat::create([
            'tour_id' => $tour->id,
            'reservation_id' => $reservation1->id,
            'floor_number' => 1,
            'seat_number' => $i,
        ]);
    }

    // Seller 2 sells 2 seats @ S/ 20.00 = S/ 40.00 (Retention 20/seat => Company: 40, Seller: 0)
    $reservation2 = \App\Models\Reservation::create([
        'customer_first_name' => 'Pedro',
        'customer_last_name' => 'Alvarez',
        'customer_dni' => '44445522',
        'customer_phone' => '999888772',
        'tour_id' => $tour->id,
        'seller_id' => $seller2->id,
        'total_selling_price' => 40.00,
    ]);

    for ($i = 3; $i <= 4; $i++) {
        \App\Models\ReservedSeat::create([
            'tour_id' => $tour->id,
            'reservation_id' => $reservation2->id,
            'floor_number' => 1,
            'seat_number' => $i,
        ]);
    }

    $response = $this->actingAs($admin)->get(route('tours.commissions', $tour));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tours/commissions')
            ->where('summary.totalRevenue', 80)
            ->where('summary.totalCompanyRetention', 70) // 30 + 40 = 70
            ->where('summary.totalSellersNetEarnings', 10) // 10 + 0 = 10
            ->where('sellerBreakdown.0.totalCompanyRetention', 30)
            ->where('sellerBreakdown.0.totalSellerEarnings', 10)
            ->where('sellerBreakdown.0.reservations.0.effectiveRetentionPerSeat', 15)
            ->where('sellerBreakdown.1.totalCompanyRetention', 40)
            ->where('sellerBreakdown.1.totalSellerEarnings', 0)
            ->where('sellerBreakdown.1.reservations.0.effectiveRetentionPerSeat', 20)
        );
});
