<?php

use App\Models\ElectronicTicket;
use App\Models\Employee;
use App\Models\EmployeeType;
use App\Models\Reservation;
use App\Models\Tour;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('unauthenticated users cannot access electronic ticket endpoints', function () {
    $sellerType = EmployeeType::create(['name' => 'Seller']);
    $seller = Employee::create([
        'first_name' => 'Vendedor',
        'last_name' => 'Ticket',
        'dni' => '50505050',
        'email' => 'vendedor.ticket@riviera.com',
        'cellphone' => '950505050',
        'employee_type_id' => $sellerType->id,
    ]);

    $tour = Tour::create(['date' => '2026-12-01', 'departure_time' => '08:00:00']);

    $res = Reservation::create([
        'customer_first_name' => 'Test',
        'customer_last_name' => 'User',
        'customer_dni' => '12121212',
        'customer_phone' => '912121212',
        'tour_id' => $tour->id,
        'seller_id' => $seller->id,
        'total_selling_price' => 100.00,
    ]);

    $ticket = ElectronicTicket::create([
        'reservation_id' => $res->id,
        'series' => 'B001',
        'number' => '00000001',
        'total_amount' => 100.00,
        'issued_at' => now(),
        'status' => 'ISSUED',
    ]);

    $this->get(route('tickets'))->assertRedirect(route('login'));
    $this->get(route('tickets.show', $ticket))->assertRedirect(route('login'));
});

test('admin can list electronic tickets with pagination', function () {
    $admin = User::factory()->create();

    $tour = Tour::create(['date' => '2026-12-01', 'departure_time' => '08:00:00']);
    $sellerType = EmployeeType::create(['name' => 'Seller']);
    $seller = Employee::create([
        'first_name' => 'Ana',
        'last_name' => 'Sosa',
        'dni' => '66778899',
        'email' => 'ana.sosa@riviera.com',
        'cellphone' => '912345670',
        'employee_type_id' => $sellerType->id,
    ]);

    $res1 = Reservation::create([
        'customer_first_name' => 'Carlos',
        'customer_last_name' => 'Gomez',
        'customer_dni' => '10101010',
        'customer_phone' => '900100200',
        'tour_id' => $tour->id,
        'seller_id' => $seller->id,
        'total_selling_price' => 100.00,
    ]);

    $res2 = Reservation::create([
        'customer_first_name' => 'David',
        'customer_last_name' => 'Perez',
        'customer_dni' => '20202020',
        'customer_phone' => '900200300',
        'tour_id' => $tour->id,
        'seller_id' => $seller->id,
        'total_selling_price' => 200.00,
    ]);

    ElectronicTicket::create([
        'reservation_id' => $res1->id,
        'series' => 'B001',
        'number' => '00000001',
        'total_amount' => 100.00,
        'issued_at' => now(),
        'status' => 'ISSUED',
    ]);

    ElectronicTicket::create([
        'reservation_id' => $res2->id,
        'series' => 'B001',
        'number' => '00000002',
        'total_amount' => 200.00,
        'issued_at' => now(),
        'status' => 'ISSUED',
    ]);

    $response = $this->actingAs($admin)->get(route('tickets', ['per_page' => 10, 'page' => 1]));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tickets/tickets')
            ->has('tickets', 2)
            ->has('pagination')
            ->has('filters')
        );
});

test('admin can search electronic tickets by series, number, customer DNI or name', function () {
    $admin = User::factory()->create();

    $sellerType = EmployeeType::create(['name' => 'Seller']);
    $seller = Employee::create([
        'first_name' => 'Vendedor',
        'last_name' => 'Search',
        'dni' => '60606060',
        'email' => 'vendedor.search@riviera.com',
        'cellphone' => '960606060',
        'employee_type_id' => $sellerType->id,
    ]);

    $tour = Tour::create(['date' => '2026-12-05', 'departure_time' => '09:00:00']);

    $res1 = Reservation::create([
        'customer_first_name' => 'Juan',
        'customer_last_name' => 'Valdez',
        'customer_dni' => '44332211',
        'customer_phone' => '944332211',
        'tour_id' => $tour->id,
        'seller_id' => $seller->id,
        'total_selling_price' => 120.00,
    ]);

    $res2 = Reservation::create([
        'customer_first_name' => 'Maria',
        'customer_last_name' => 'Delgado',
        'customer_dni' => '99887766',
        'customer_phone' => '999887766',
        'tour_id' => $tour->id,
        'seller_id' => $seller->id,
        'total_selling_price' => 180.00,
    ]);

    ElectronicTicket::create([
        'reservation_id' => $res1->id,
        'series' => 'B001',
        'number' => '00000005',
        'total_amount' => 120.00,
        'issued_at' => now(),
        'status' => 'ISSUED',
    ]);

    ElectronicTicket::create([
        'reservation_id' => $res2->id,
        'series' => 'B001',
        'number' => '00000006',
        'total_amount' => 180.00,
        'issued_at' => now(),
        'status' => 'ISSUED',
    ]);

    // Search by DNI '44332211'
    $responseDni = $this->actingAs($admin)->get(route('tickets', ['search' => '44332211']));
    $responseDni->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tickets/tickets')
            ->has('tickets', 1)
            ->where('tickets.0.number', '00000005')
            ->where('tickets.0.customerDni', '44332211')
        );

    // Search by Ticket Number '00000006'
    $responseNumber = $this->actingAs($admin)->get(route('tickets', ['search' => '00000006']));
    $responseNumber->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tickets/tickets')
            ->has('tickets', 1)
            ->where('tickets.0.number', '00000006')
            ->where('tickets.0.customerName', 'Maria Delgado')
        );
});

test('admin can view electronic ticket details via JSON endpoint', function () {
    $admin = User::factory()->create();

    $sellerType = EmployeeType::create(['name' => 'Seller']);
    $seller = Employee::create([
        'first_name' => 'Vendedor',
        'last_name' => 'Detail',
        'dni' => '70707070',
        'email' => 'vendedor.detail@riviera.com',
        'cellphone' => '970707070',
        'employee_type_id' => $sellerType->id,
    ]);

    $tour = Tour::create(['date' => '2026-12-10', 'departure_time' => '10:00:00']);
    $res = Reservation::create([
        'customer_first_name' => 'Roberto',
        'customer_last_name' => 'Suarez',
        'customer_dni' => '77665544',
        'customer_phone' => '977665544',
        'tour_id' => $tour->id,
        'seller_id' => $seller->id,
        'total_selling_price' => 150.00,
    ]);

    $ticket = ElectronicTicket::create([
        'reservation_id' => $res->id,
        'series' => 'B001',
        'number' => '00000010',
        'total_amount' => 150.00,
        'issued_at' => now(),
        'status' => 'ISSUED',
    ]);

    $response = $this->actingAs($admin)->get(route('tickets.show', $ticket));

    $response->assertOk()
        ->assertJson([
            'id' => $ticket->id,
            'series' => 'B001',
            'number' => '00000010',
            'totalAmount' => 150.00,
            'status' => 'ISSUED',
        ]);
});
