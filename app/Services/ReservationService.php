<?php

namespace App\Services;

use App\Models\ElectronicTicket;
use App\Models\Reservation;
use App\Models\ReservedSeat;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReservationService
{
	public function create(array $payload): Reservation
	{
		return DB::transaction(function () use ($payload) {
			$customerData = $payload['customer'];
			$reservationData = $payload['reservation'];
			$items = $payload['reservationItems'];
			$seats = $payload['reservedSeats'];
			$totalSellingPrice = $this->calculateTotalSellingPrice($items);

			$reservation = Reservation::create([
				'customer_first_name' => $customerData['firstName'],
				'customer_last_name' => $customerData['lastName'],
				'customer_dni' => $customerData['dni'],
				'customer_phone' => $customerData['cellphone'],
				'tour_id' => $reservationData['tour']['id'],
				'description' => $reservationData['description'],
				'seller_id' => $reservationData['seller']['id'],
				'color_group' => $reservationData['colorGroup'],
				'total_selling_price' => $totalSellingPrice,
			]);

			$this->assertSeatsAreAvailable($reservation->tour_id, $seats, null);

			$reservation->reservationItems()->createMany(
				$this->mapItemsForPersistence($items)->all()
			);

			$reservation->reservedSeats()->createMany(
				$this->mapSeatsForPersistence($reservation->tour_id, $seats)->all()
			);

			$this->generateElectronicTicket($reservation);

			return $reservation;
		});
	}

	public function update(Reservation $reservation, array $payload): Reservation
	{
		return DB::transaction(function () use ($reservation, $payload) {
			$customerData = $payload['customer'];
			$reservationData = $payload['reservation'];
			$items = $payload['reservationItems'];
			$seats = $payload['reservedSeats'];
			$totalSellingPrice = $this->calculateTotalSellingPrice($items);

			$reservation->update([
				'customer_first_name' => $customerData['firstName'],
				'customer_last_name' => $customerData['lastName'],
				'customer_dni' => $customerData['dni'],
				'customer_phone' => $customerData['cellphone'],
				'description' => $reservationData['description'],
				'color_group' => $reservationData['colorGroup'],
				'seller_id' => $reservationData['seller']['id'],
				'total_selling_price' => $totalSellingPrice,
			]);

			$this->assertSeatsAreAvailable($reservation->tour_id, $seats, $reservation->id);

			// Keep items simple: replace all children in one transaction.
			$reservation->reservationItems()->delete();
			$reservation->reservationItems()->createMany(
				$this->mapItemsForPersistence($items)->all()
			);

			$this->syncReservedSeats($reservation, $seats);

			if ($reservation->electronicTicket) {
				$reservation->electronicTicket->update([
					'total_amount' => $totalSellingPrice,
				]);
			} else {
				$this->generateElectronicTicket($reservation);
			}

			return $reservation;
		});
	}

	public function generateElectronicTicket(Reservation $reservation): ElectronicTicket
	{
		$series = 'B001';
		$lastTicket = ElectronicTicket::where('series', $series)
			->orderBy('id', 'desc')
			->first();

		$nextNumber = 1;
		if ($lastTicket && is_numeric($lastTicket->number)) {
			$nextNumber = ((int) $lastTicket->number) + 1;
		}

		$formattedNumber = str_pad((string) $nextNumber, 8, '0', STR_PAD_LEFT);

		return ElectronicTicket::create([
			'reservation_id' => $reservation->id,
			'series' => $series,
			'number' => $formattedNumber,
			'total_amount' => $reservation->total_selling_price,
			'issued_at' => now(),
			'status' => 'ISSUED',
		]);
	}

	public function delete(Reservation $reservation): void
	{
		DB::transaction(function () use ($reservation) {
			$reservation->reservationItems()->delete();
			$reservation->reservedSeats()->delete();
			$reservation->delete();
		});
	}

	private function mapItemsForPersistence(array $items): Collection
	{
		return collect($items)
			->map(function (array $item) {
				$quantity = (int) $item['quantity'];
				$price = round((float) $item['price'], 2);

				return [
					'quantity' => $quantity,
					'price' => $price,
					'subtotal' => round($quantity * $price, 2),
				];
			})
			->values();
	}

	private function mapSeatsForPersistence(int $tourId, array $seats): Collection
	{
		return collect($seats)
			->map(function (array $seat) use ($tourId) {
				return [
					'seat_number' => (string) $seat['seatNumber'],
					'floor_number' => (string) $seat['floorNumber'],
					'tour_id' => $tourId,
				];
			})
			->values();
	}

	private function syncReservedSeats(Reservation $reservation, array $seats): void
	{
		$existingSeats = $reservation->reservedSeats()
			->get()
			->keyBy(fn (ReservedSeat $seat) => $seat->floor_number.'-'.$seat->seat_number);

		$incomingKeys = collect($seats)
			->map(fn (array $seat) => (string) $seat['floorNumber'].'-'.(string) $seat['seatNumber'])
			->values();

		foreach ($existingSeats as $key => $existingSeat) {
			if (! $incomingKeys->contains($key)) {
				$existingSeat->delete();
			}
		}

		foreach ($seats as $seat) {
			$key = (string) $seat['floorNumber'].'-'.(string) $seat['seatNumber'];

			if ($existingSeats->has($key)) {
				continue;
			}

			$reservation->reservedSeats()->create([
				'seat_number' => (string) $seat['seatNumber'],
				'floor_number' => (string) $seat['floorNumber'],
				'tour_id' => $reservation->tour_id,
			]);
		}
	}

	private function assertSeatsAreAvailable(int $tourId, array $seats, ?int $currentReservationId): void
	{
		foreach ($seats as $seat) {
			$query = ReservedSeat::where('tour_id', $tourId)
				->where('floor_number', (string) $seat['floorNumber'])
				->where('seat_number', (string) $seat['seatNumber']);

			if ($currentReservationId !== null) {
				$query->where('reservation_id', '!=', $currentReservationId);
			}

			$exists = $query->lockForUpdate()->exists();

			if ($exists) {
				throw ValidationException::withMessages([
					'reservedSeats' => 'Uno o más asientos ya fueron reservados por otro usuario. Recarga la página y vuelve a intentarlo.',
				]);
			}
		}
	}

	private function calculateTotalSellingPrice(array $items): float
	{
		return round(collect($items)
			->sum(fn (array $item) => (int) $item['quantity'] * round((float) $item['price'], 2)), 2);
	}
}
