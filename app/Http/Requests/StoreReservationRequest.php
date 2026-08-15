<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreReservationRequest extends FormRequest
{
	public function authorize(): bool
	{
		return true;
	}

	public function rules(): array
	{
		return [
			'customer' => ['required', 'array'],
			'customer.firstName' => ['required', 'string', 'max:120'],
			'customer.lastName' => ['required', 'string', 'max:120'],
			'customer.dni' => ['required', 'string', 'max:20'],
			'customer.cellphone' => ['required', 'string', 'max:25'],

			'reservation' => ['required', 'array'],
			'reservation.tour' => ['required', 'array'],
			'reservation.tour.id' => ['required', 'integer', 'exists:tours,id'],
			'reservation.seller' => ['required', 'array'],
			'reservation.seller.id' => ['required', 'integer', 'exists:employees,id'],
			'reservation.description' => ['nullable', 'string', 'max:1000'],
			'reservation.colorGroup' => ['required', 'string', 'max:20'],

			'reservedSeats' => ['required', 'array', 'min:1'],
			'reservedSeats.*.seatNumber' => ['required', 'integer', 'min:1'],
			'reservedSeats.*.floorNumber' => ['required', 'integer', 'min:1'],

			'reservationItems' => ['required', 'array', 'min:1'],
			'reservationItems.*.id' => ['nullable', 'integer'],
			'reservationItems.*.quantity' => ['required', 'integer', 'min:1'],
			'reservationItems.*.price' => ['required', 'numeric', 'min:0.01'],
			'reservationItems.*.subtotal' => ['nullable', 'numeric', 'min:0'],
		];
	}

	public function withValidator(Validator $validator): void
	{
		$validator->after(function (Validator $validator) {
			$reservedSeats = collect($this->input('reservedSeats', []));
			$reservationItems = collect($this->input('reservationItems', []));

			$duplicateSeats = $reservedSeats
				->map(fn ($seat) => ($seat['floorNumber'] ?? '').'-'.($seat['seatNumber'] ?? ''))
				->duplicates();

			if ($duplicateSeats->isNotEmpty()) {
				$validator->errors()->add('reservedSeats', 'Hay asientos repetidos en la selección.');
			}

			$totalSeatQuantity = $reservationItems->sum(fn ($item) => (int) ($item['quantity'] ?? 0));

			if ($totalSeatQuantity !== $reservedSeats->count()) {
				$validator->errors()->add('reservationItems', 'La suma de cantidades debe ser igual a la cantidad de asientos reservados.');
			}
		});
	}

	public function messages(): array
	{
		return [
			'customer.required' => 'Los datos del cliente son obligatorios.',
			'customer.firstName.required' => 'El nombre del cliente es obligatorio.',
			'customer.lastName.required' => 'El apellido del cliente es obligatorio.',
			'customer.dni.required' => 'El DNI del cliente es obligatorio.',
			'customer.cellphone.required' => 'El teléfono del cliente es obligatorio.',
			'reservation.required' => 'Los datos de reservación son obligatorios.',
			'reservation.tour.id.exists' => 'El tour seleccionado no existe.',
			'reservation.seller.id.exists' => 'El vendedor seleccionado no existe.',
			'reservedSeats.required' => 'Debes seleccionar al menos un asiento.',
			'reservationItems.required' => 'Debes registrar al menos un item de precio.',
		];
	}
}
