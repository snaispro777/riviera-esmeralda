<?php

namespace App\Http\Controllers;

use App\Helpers\StringHelper;
use App\Http\Requests\StoreReservationRequest;
use App\Models\Reservation;
use App\Services\ReservationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReservationController extends Controller
{
    public function __construct(private readonly ReservationService $reservationService) {}

    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 5);
        $page = $request->input('page', 1);

        $query = Reservation::with(['tour', 'seller', 'electronicTicket', 'reservationItems', 'reservedSeats']);

        $reservationsPaginated = $query->orderBy('id', 'desc')->paginate($perPage, ['*'], 'page', $page);

        $reservationsFormatted = $reservationsPaginated->getCollection()->map(function ($reservation) {
            $reservationArray = StringHelper::convertKeysToCamel($reservation->toArray());

            $reservationArray['customerName'] = trim(($reservation->customer_first_name ?? '') . ' ' . ($reservation->customer_last_name ?? ''));
            if ($reservation->tour) {
                $reservationArray['tourDate'] = $reservation->tour->date;
            }
            if ($reservation->seller) {
                $reservationArray['sellerName'] = $reservation->seller->first_name . ' ' . $reservation->seller->last_name;
            }
            if ($reservation->electronicTicket) {
                $reservationArray['ticketNumber'] = $reservation->electronicTicket->series . '-' . $reservation->electronicTicket->number;
            }

            return $reservationArray;
        });

        return Inertia::render('reservations/reservations', [
            'reservations' => $reservationsFormatted,
            'pagination' => [
                'currentPage' => $reservationsPaginated->currentPage(),
                'perPage' => $reservationsPaginated->perPage(),
                'total' => $reservationsPaginated->total(),
                'lastPage' => $reservationsPaginated->lastPage(),
                'from' => $reservationsPaginated->firstItem(),
                'to' => $reservationsPaginated->lastItem(),
            ],
        ]);
    }

    public function store(StoreReservationRequest $request)
    {
        $newReservation = $this->reservationService->create($request->validated());

        return redirect()->route('tours.edit', $newReservation->tour->id);
    }

    public function update(Reservation $reservation, StoreReservationRequest $request)
    {
        $updatedReservation = $this->reservationService->update($reservation, $request->validated());

        return redirect()->route('tours.edit', $updatedReservation->tour_id)->with('notification', [
            'type' => 'success',
            'message' => 'Reservación actualizada exitosamente',
        ]);
    }

    public function destroy(Reservation $reservation)
    {
        $this->reservationService->delete($reservation);

        return redirect()->back();
    }
}
