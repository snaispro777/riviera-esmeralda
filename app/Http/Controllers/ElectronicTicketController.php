<?php

namespace App\Http\Controllers;

use App\Helpers\StringHelper;
use App\Models\ElectronicTicket;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ElectronicTicketController extends Controller
{
    public function index(Request $request)
    {
        $perPage = (int) $request->input('per_page', 10);
        $page = (int) $request->input('page', 1);
        $search = $request->input('search', '');

        $query = ElectronicTicket::with([
            'reservation.seller',
            'reservation.tour',
            'reservation.reservationItems',
            'reservation.reservedSeats',
        ]);

        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('series', 'like', "%{$search}%")
                  ->orWhere('number', 'like', "%{$search}%")
                  ->orWhereHas('reservation', function ($resQuery) use ($search) {
                      $resQuery->where('customer_first_name', 'like', "%{$search}%")
                               ->orWhere('customer_last_name', 'like', "%{$search}%")
                               ->orWhere('customer_dni', 'like', "%{$search}%");
                  });
            });
        }

        $ticketsPaginated = $query->orderBy('id', 'desc')->paginate($perPage, ['*'], 'page', $page);

        $ticketsFormatted = $ticketsPaginated->getCollection()->map(function ($ticket) {
            $ticketArray = StringHelper::convertKeysToCamel($ticket->toArray());
            
            if ($ticket->reservation) {
                $ticketArray['customerName'] = trim(($ticket->reservation->customer_first_name ?? '') . ' ' . ($ticket->reservation->customer_last_name ?? ''));
                $ticketArray['customerDni'] = $ticket->reservation->customer_dni;
                $ticketArray['customerPhone'] = $ticket->reservation->customer_phone;
                if ($ticket->reservation->seller) {
                    $ticketArray['sellerName'] = trim(($ticket->reservation->seller->first_name ?? '') . ' ' . ($ticket->reservation->seller->last_name ?? ''));
                }
                if ($ticket->reservation->tour) {
                    $ticketArray['tourDate'] = $ticket->reservation->tour->date;
                }
            }

            return $ticketArray;
        });

        return Inertia::render('tickets/tickets', [
            'tickets' => $ticketsFormatted,
            'pagination' => [
                'currentPage' => $ticketsPaginated->currentPage(),
                'perPage' => $ticketsPaginated->perPage(),
                'total' => $ticketsPaginated->total(),
                'lastPage' => $ticketsPaginated->lastPage(),
                'from' => $ticketsPaginated->firstItem(),
                'to' => $ticketsPaginated->lastItem(),
            ],
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function show(ElectronicTicket $electronicTicket)
    {
        $electronicTicket->load([
            'reservation.seller',
            'reservation.tour',
            'reservation.reservationItems',
            'reservation.reservedSeats',
        ]);

        $ticketFormatted = StringHelper::convertKeysToCamel($electronicTicket->toArray());

        return response()->json($ticketFormatted);
    }
}
