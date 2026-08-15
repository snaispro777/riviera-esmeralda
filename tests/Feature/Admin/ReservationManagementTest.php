<?php

use App\Models\Employee;
use App\Models\EmployeeType;
use App\Models\Reservation;
use App\Models\ReservedSeat;
use App\Models\Tour;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('unauthenticated users cannot access reservation store endpoint', function () {
    $this->post(route('reservations.store'), [])->assertRedirect(route('login'));
});

test('admin can create a reservation with customer, items, seats, seller and color group', function () {
    $admin = User::factory()->create();
    $sellerType = EmployeeType::create(['name' => 'Seller']);
    $seller = Employee::create([
        'first_name' => 'Lucia',
        'last_name' => 'Flores',
        'dni' => '55667788',
        'email' => 'lucia@riviera.com',
        'cellphone' => '987654320',
        'employee_type_id' => $sellerType->id,
    ]);

    $tour = Tour::create([
        'date' => '2026-11-05',
        'departure_time' => '09:00:00',
    ]);

    $payload = [
        'customer' => [
            'firstName' => 'Diego',
            'lastName' => 'Navarro',
            'dni' => '87654321',
            'cellphone' => '955112233',
        ],
        'reservation' => [
            'tour' => ['id' => $tour->id],
            'seller' => ['id' => $seller->id],
            'description' => 'Tour Privado VIP',
            'colorGroup' => '#2ECC71',
        ],
        'reservationItems' => [
            ['quantity' => 1, 'price' => 75.00],
            ['quantity' => 1, 'price' => 20.00],
        ],
        'reservedSeats' => [
            ['floorNumber' => 1, 'seatNumber' => 5],
            ['floorNumber' => 1, 'seatNumber' => 6],
        ],
    ];

    $response = $this->actingAs($admin)->post(route('reservations.store'), $payload);

    $response->assertRedirect(route('tours.edit', $tour->id));

    $this->assertDatabaseHas('reservations', [
        'customer_first_name' => 'Diego',
        'customer_last_name' => 'Navarro',
        'customer_dni' => '87654321',
        'customer_phone' => '955112233',
        'tour_id' => $tour->id,
        'seller_id' => $seller->id,
        'color_group' => '#2ECC71',
        'total_selling_price' => 95.00,
    ]);

    $reservation = Reservation::where('customer_dni', '87654321')->first();
    expect($reservation)->not->toBeNull();

    // Check items created
    expect($reservation->reservationItems()->count())->toBe(2);

    // Check seats created
    expect($reservation->reservedSeats()->count())->toBe(2);
    $this->assertDatabaseHas('reserved_seats', [
        'reservation_id' => $reservation->id,
        'tour_id' => $tour->id,
        'floor_number' => '1',
        'seat_number' => '5',
    ]);

    // Check electronic ticket auto-generation
    $this->assertDatabaseHas('electronic_tickets', [
        'reservation_id' => $reservation->id,
        'series' => 'B001',
        'total_amount' => 95.00,
        'status' => 'ISSUED',
    ]);
});

test('anti-overbooking validation prevents reserving already occupied seats on same tour', function () {
    $admin = User::factory()->create();
    $sellerType = EmployeeType::create(['name' => 'Seller']);
    $seller = Employee::create([
        'first_name' => 'S1',
        'last_name' => 'L1',
        'dni' => '11223344',
        'email' => 's1@riviera.com',
        'cellphone' => '900000000',
        'employee_type_id' => $sellerType->id,
    ]);

    $tour = Tour::create([
        'date' => '2026-11-10',
        'departure_time' => '08:00:00',
    ]);

    // First reservation takes floor 1 seat 10
    $payload1 = [
        'customer' => ['firstName' => 'A', 'lastName' => 'B', 'dni' => '11111111', 'cellphone' => '911111111'],
        'reservation' => ['tour' => ['id' => $tour->id], 'seller' => ['id' => $seller->id], 'description' => '', 'colorGroup' => '#FFFFFF'],
        'reservationItems' => [['quantity' => 1, 'price' => 50.00]],
        'reservedSeats' => [['floorNumber' => 1, 'seatNumber' => 10]],
    ];
    $this->actingAs($admin)->post(route('reservations.store'), $payload1);

    // Second reservation attempts to take same floor 1 seat 10 on the same tour
    $payload2 = [
        'customer' => ['firstName' => 'C', 'lastName' => 'D', 'dni' => '22222222', 'cellphone' => '922222222'],
        'reservation' => ['tour' => ['id' => $tour->id], 'seller' => ['id' => $seller->id], 'description' => '', 'colorGroup' => '#FFFFFF'],
        'reservationItems' => [['quantity' => 1, 'price' => 50.00]],
        'reservedSeats' => [['floorNumber' => 1, 'seatNumber' => 10]],
    ];

    $response = $this->actingAs($admin)->post(route('reservations.store'), $payload2);
    $response->assertSessionHasErrors(['reservedSeats']);
});

test('admin can update reservation, modify items and sync seats', function () {
    $admin = User::factory()->create();
    $sellerType = EmployeeType::create(['name' => 'Seller']);
    $seller = Employee::create([
        'first_name' => 'S2',
        'last_name' => 'L2',
        'dni' => '22334455',
        'email' => 's2@riviera.com',
        'cellphone' => '900000002',
        'employee_type_id' => $sellerType->id,
    ]);

    $tour = Tour::create([
        'date' => '2026-11-15',
        'departure_time' => '08:00:00',
    ]);

    // Initial creation
    $initialPayload = [
        'customer' => ['firstName' => 'Original', 'lastName' => 'Client', 'dni' => '33334444', 'cellphone' => '933334444'],
        'reservation' => ['tour' => ['id' => $tour->id], 'seller' => ['id' => $seller->id], 'description' => 'Original Note', 'colorGroup' => '#AAAAAA'],
        'reservationItems' => [['quantity' => 1, 'price' => 100.00]],
        'reservedSeats' => [['floorNumber' => 1, 'seatNumber' => 1]],
    ];
    $this->actingAs($admin)->post(route('reservations.store'), $initialPayload);
    $reservation = Reservation::where('customer_dni', '33334444')->first();

    // Update reservation: change name, add seat 2, update items to match 2 seats
    $updatePayload = [
        'customer' => ['firstName' => 'Updated', 'lastName' => 'Client Name', 'dni' => '33334444', 'cellphone' => '933334444'],
        'reservation' => ['tour' => ['id' => $tour->id], 'seller' => ['id' => $seller->id], 'description' => 'Updated Note', 'colorGroup' => '#BBBBBB'],
        'reservationItems' => [['quantity' => 2, 'price' => 80.00]],
        'reservedSeats' => [
            ['floorNumber' => 1, 'seatNumber' => 1],
            ['floorNumber' => 1, 'seatNumber' => 2],
        ],
    ];

    $response = $this->actingAs($admin)->put(route('reservations.update', $reservation), $updatePayload);

    $response->assertRedirect(route('tours.edit', $tour->id))
        ->assertSessionHas('notification', [
            'type' => 'success',
            'message' => 'Reservación actualizada exitosamente',
        ]);

    $reservation->refresh();
    expect($reservation->customer_first_name)->toBe('Updated')
        ->and($reservation->total_selling_price)->toEqual(160.00)
        ->and($reservation->reservedSeats()->count())->toBe(2)
        ->and($reservation->electronicTicket->total_amount)->toEqual(160.00);
});

test('admin can delete reservation and release reserved seats', function () {
    $admin = User::factory()->create();
    $sellerType = EmployeeType::create(['name' => 'Seller']);
    $seller = Employee::create([
        'first_name' => 'S3',
        'last_name' => 'L3',
        'dni' => '33445566',
        'email' => 's3@riviera.com',
        'cellphone' => '900000003',
        'employee_type_id' => $sellerType->id,
    ]);

    $tour = Tour::create([
        'date' => '2026-11-20',
        'departure_time' => '08:00:00',
    ]);

    $payload = [
        'customer' => ['firstName' => 'To', 'lastName' => 'Cancel', 'dni' => '99998888', 'cellphone' => '999988880'],
        'reservation' => ['tour' => ['id' => $tour->id], 'seller' => ['id' => $seller->id], 'description' => '', 'colorGroup' => '#000000'],
        'reservationItems' => [['quantity' => 1, 'price' => 50.00]],
        'reservedSeats' => [['floorNumber' => 1, 'seatNumber' => 15]],
    ];
    $this->actingAs($admin)->post(route('reservations.store'), $payload);
    $reservation = Reservation::where('customer_dni', '99998888')->first();

    $response = $this->actingAs($admin)->delete(route('reservations.destroy', $reservation));

    $response->assertRedirect();
    $this->assertSoftDeleted('reservations', ['id' => $reservation->id]);
    $this->assertDatabaseMissing('reserved_seats', ['reservation_id' => $reservation->id]);
    $this->assertDatabaseMissing('reservation_items', ['reservation_id' => $reservation->id]);
});
