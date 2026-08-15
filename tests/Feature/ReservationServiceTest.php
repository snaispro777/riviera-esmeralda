<?php

use App\Models\Reservation;
use App\Services\ReservationService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

function createSellerForReservationTests(string $suffix): int
{
    $employeeTypeId = DB::table('employee_types')->insertGetId([
        'name' => 'Seller '.$suffix,
    ]);

    return DB::table('employees')->insertGetId([
        'first_name' => 'Seller',
        'last_name' => 'Test '.$suffix,
        'cellphone' => '999000'.$suffix,
        'email' => 'seller'.$suffix.'@example.com',
        'employee_type_id' => $employeeTypeId,
        'dni' => 'DNI-SELLER-'.$suffix,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
}

function createTourForReservationTests(string $suffix): int
{
    return DB::table('tours')->insertGetId([
        'date' => now()->toDateString(),
        'departure_time' => '08:00:00',
        'arrival_time' => null,
        'duration' => null,
        'total_passengers' => 0,
        'total_amount_raised' => 0,
        'driver_id' => null,
        'guider_id' => null,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
}

function reservationPayload(
    int $tourId,
    int $sellerId,
    string $dni,
    array $seats,
    array $items,
    string $description = 'Reserva de prueba'
): array {
    return [
        'customer' => [
            'firstName' => 'Juan',
            'lastName' => 'Perez',
            'dni' => $dni,
            'cellphone' => '999111222',
        ],
        'reservation' => [
            'tour' => ['id' => $tourId],
            'seller' => ['id' => $sellerId],
            'description' => $description,
            'colorGroup' => '#2563EB',
        ],
        'reservedSeats' => $seats,
        'reservationItems' => $items,
    ];
}

test('creates reservation atomically and recalculates subtotals in backend', function () {
    $sellerId = createSellerForReservationTests('001');
    $tourId = createTourForReservationTests('001');

    $payload = reservationPayload(
        $tourId,
        $sellerId,
        '12345678',
        [
            ['seatNumber' => 1, 'floorNumber' => 1],
            ['seatNumber' => 2, 'floorNumber' => 1],
        ],
        [
            ['quantity' => 2, 'price' => 55.5, 'subtotal' => 1],
        ]
    );

    $reservation = app(ReservationService::class)->create($payload);

    $reservation->load(['reservationItems', 'reservedSeats']);

    expect($reservation->customer_dni)->toBe('12345678');
    expect($reservation->customer_first_name)->toBe('Juan');
    expect($reservation->reservationItems)->toHaveCount(1);
    expect((float) $reservation->reservationItems->first()->subtotal)->toBe(111.0);
    expect($reservation->reservedSeats)->toHaveCount(2);
});

test('updates reservation with hybrid policy: recreates items and syncs seats by difference', function () {
    $sellerId = createSellerForReservationTests('003');
    $tourId = createTourForReservationTests('003');
    $service = app(ReservationService::class);

    $reservation = $service->create(reservationPayload(
        $tourId,
        $sellerId,
        '33333333',
        [
            ['seatNumber' => 10, 'floorNumber' => 1],
            ['seatNumber' => 11, 'floorNumber' => 1],
        ],
        [
            ['quantity' => 2, 'price' => 35, 'subtotal' => 70],
        ]
    ));

    $initialSeatToKeep = $reservation->reservedSeats()->where('seat_number', '11')->firstOrFail();

    $updatePayload = reservationPayload(
        $tourId,
        $sellerId,
        '33333333',
        [
            ['seatNumber' => 11, 'floorNumber' => 1],
            ['seatNumber' => 12, 'floorNumber' => 1],
        ],
        [
            ['quantity' => 1, 'price' => 40, 'subtotal' => 999],
            ['quantity' => 1, 'price' => 60, 'subtotal' => 999],
        ],
        'Reserva actualizada'
    );

    $updatedReservation = $service->update($reservation->fresh(), $updatePayload);
    $updatedReservation->load(['reservationItems', 'reservedSeats']);

    expect($updatedReservation->reservationItems)->toHaveCount(2);
    expect(
        $updatedReservation->reservationItems->pluck('subtotal')->map(fn ($value) => (float) $value)->all()
    )->toBe([40.0, 60.0]);

    $seatKeys = $updatedReservation->reservedSeats
        ->map(fn ($seat) => $seat->floor_number.'-'.$seat->seat_number)
        ->sort()
        ->values()
        ->all();

    expect($seatKeys)->toBe(['1-11', '1-12']);

    $keptSeat = $updatedReservation->reservedSeats
        ->firstWhere('seat_number', 11);

    expect($keptSeat)->not->toBeNull();
    expect($keptSeat->id)->toBe($initialSeatToKeep->id);
});

test('rejects create when seat is already reserved in the same tour', function () {
    $sellerId = createSellerForReservationTests('004');
    $tourId = createTourForReservationTests('004');
    $service = app(ReservationService::class);

    $service->create(reservationPayload(
        $tourId,
        $sellerId,
        '44444444',
        [
            ['seatNumber' => 20, 'floorNumber' => 2],
        ],
        [
            ['quantity' => 1, 'price' => 80, 'subtotal' => 80],
        ]
    ));

    $duplicatedSeatPayload = reservationPayload(
        $tourId,
        $sellerId,
        '55555555',
        [
            ['seatNumber' => 20, 'floorNumber' => 2],
        ],
        [
            ['quantity' => 1, 'price' => 90, 'subtotal' => 90],
        ]
    );

    expect(fn () => $service->create($duplicatedSeatPayload))
        ->toThrow(ValidationException::class);

    expect(Reservation::count())->toBe(1);
});
