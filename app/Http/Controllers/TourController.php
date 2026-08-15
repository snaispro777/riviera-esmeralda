<?php

namespace App\Http\Controllers;

use App\Helpers\CommissionHelper;
use App\Helpers\StringHelper;
use App\Models\Employee;
use App\Models\EmployeeType;
use App\Models\Tour;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class TourController extends Controller
{
    private int $GUIDER_TYPE = 1;

    private int $DRIVER_TYPE = 2;

    private int $SELLER_TYPE = 3;

    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 10);
        $page = $request->input('page', 1);

        $toursPaginated = Tour::orderBy('id', 'desc')->paginate($perPage, ['*'], 'page', $page);

        $toursFormatted = $toursPaginated->getCollection()->map(function ($tour) {
            return StringHelper::convertKeysToCamel($tour->toArray());
        })->toArray();

        return Inertia::render('tours/tours', [
            'tours' => $toursFormatted,
            'pagination' => [
                'currentPage' => $toursPaginated->currentPage(),
                'perPage' => $toursPaginated->perPage(),
                'total' => $toursPaginated->total(),
                'lastPage' => $toursPaginated->lastPage(),
                'from' => $toursPaginated->firstItem(),
                'to' => $toursPaginated->lastItem(),
            ],
        ])->with('notification', session()->pull('notification'));
    }

    public function store(Request $request)
    {
        $tour = Tour::create([
            'date' => $request['date'],
            'departure_time' => $request['departure_time'],
            'arrival_time' => null,
            'duration' => null,
            'driver_id' => null,
            'guider_id' => null,
        ]);

        return redirect()->route('tours.edit', $tour->id)->with('notification', [
            'type' => 'success',
            'message' => 'Tour creado exitosamente!',
        ]);
    }

    public function commissions(Tour $tour)
    {
        $tour->load([
            'driver',
            'guider',
            'reservations' => function ($query) {
                $query->with(['seller', 'reservedSeats', 'reservationItems', 'electronicTicket']);
            },
        ]);

        $sellerGroups = [];
        $totalRevenue = 0.0;
        $totalCompanyRetention = 0.0;
        $totalSellersNetEarnings = 0.0;
        $totalSeatsSold = 0;

        foreach ($tour->reservations as $reservation) {
            $seller = $reservation->seller;
            $sellerId = $seller ? $seller->id : 0;
            $sellerName = $seller ? "{$seller->first_name} {$seller->last_name}" : 'Sin Vendedor';
            $configuredRetention = $seller ? (float) ($seller->company_retention ?? CommissionHelper::DEFAULT_MIN_RETENTION) : CommissionHelper::DEFAULT_MIN_RETENTION;

            $seatsCount = $reservation->reservedSeats->count();
            if ($seatsCount === 0 && $reservation->reservationItems->isNotEmpty()) {
                $seatsCount = (int) $reservation->reservationItems->sum('quantity');
            }

            $sellingPrice = (float) $reservation->total_selling_price;

            $calc = CommissionHelper::calculateRetention($configuredRetention, $sellingPrice, $seatsCount);
            $companyRetention = $calc['companyRetention'];
            $sellerEarnings = $calc['sellerEarnings'];

            $totalRevenue += $sellingPrice;
            $totalCompanyRetention += $companyRetention;
            $totalSellersNetEarnings += $sellerEarnings;
            $totalSeatsSold += $seatsCount;

            if (!isset($sellerGroups[$sellerId])) {
                $sellerGroups[$sellerId] = [
                    'sellerId' => $sellerId,
                    'sellerName' => $sellerName,
                    'retentionPerSeat' => $configuredRetention,
                    'totalSeatsSold' => 0,
                    'totalRevenue' => 0.0,
                    'totalCompanyRetention' => 0.0,
                    'totalSellerEarnings' => 0.0,
                    'reservations' => [],
                ];
            }

            $sellerGroups[$sellerId]['totalSeatsSold'] += $seatsCount;
            $sellerGroups[$sellerId]['totalRevenue'] += $sellingPrice;
            $sellerGroups[$sellerId]['totalCompanyRetention'] += $companyRetention;
            $sellerGroups[$sellerId]['totalSellerEarnings'] += $sellerEarnings;

            $ticket = $reservation->electronicTicket;
            $sellerGroups[$sellerId]['reservations'][] = [
                'id' => $reservation->id,
                'customerName' => "{$reservation->customer_first_name} {$reservation->customer_last_name}",
                'customerDni' => $reservation->customer_dni ?? '-',
                'customerPhone' => $reservation->customer_phone ?? '-',
                'seatsCount' => $seatsCount,
                'totalSellingPrice' => $sellingPrice,
                'unitPrice' => $calc['unitPrice'],
                'effectiveRetentionPerSeat' => $calc['effectiveRetentionPerSeat'],
                'companyRetention' => $companyRetention,
                'sellerEarnings' => $sellerEarnings,
                'ticketNumber' => $ticket ? "{$ticket->series}-{$ticket->number}" : 'S/B',
                'electronicTicket' => $ticket ? [
                    'id' => $ticket->id,
                    'series' => $ticket->series,
                    'number' => $ticket->number,
                    'totalAmount' => (float) $ticket->total_amount,
                    'issuedAt' => $ticket->issued_at,
                    'status' => $ticket->status,
                    'customerName' => "{$reservation->customer_first_name} {$reservation->customer_last_name}",
                    'customerDni' => $reservation->customer_dni,
                    'customerPhone' => $reservation->customer_phone,
                    'sellerName' => $sellerName,
                    'tourDate' => $tour->date,
                    'reservation' => [
                        'customerFirstName' => $reservation->customer_first_name,
                        'customerLastName' => $reservation->customer_last_name,
                        'customerDni' => $reservation->customer_dni,
                        'customerPhone' => $reservation->customer_phone,
                        'totalSellingPrice' => $sellingPrice,
                        'seller' => [
                            'firstName' => $seller ? $seller->first_name : '',
                            'lastName' => $seller ? $seller->last_name : '',
                        ],
                        'reservationItems' => $reservation->reservationItems->map(fn($item) => StringHelper::convertKeysToCamel($item->toArray())),
                    ],
                ] : null,
            ];
        }

        return Inertia::render('tours/commissions', [
            'tour' => StringHelper::convertKeysToCamel($tour->toArray()),
            'summary' => [
                'totalReservations' => $tour->reservations->count(),
                'totalSeatsSold' => $totalSeatsSold,
                'totalRevenue' => round($totalRevenue, 2),
                'totalCompanyRetention' => round($totalCompanyRetention, 2),
                'totalSellersNetEarnings' => round($totalSellersNetEarnings, 2),
            ],
            'sellerBreakdown' => array_values($sellerGroups),
        ]);
    }

    public function edit(Tour $tour)
    {
        $tour->load([
            'driver',
            'guider',
            'reservations' => function ($query) {
                $query->with(['reservationItems', 'reservedSeats', 'seller', 'electronicTicket']);
            },
        ]);

        EmployeeType::ensureDefaultTypesExist();

        $drivers = Employee::where('employee_type_id', $this->DRIVER_TYPE)
            ->get()
            ->map(function ($driver) {
                return StringHelper::convertKeysToCamel($driver->toArray());
            });

        $guiders = Employee::where('employee_type_id', $this->GUIDER_TYPE)
            ->get()
            ->map(function ($guider) {
                return StringHelper::convertKeysToCamel($guider->toArray());
            });

        $sellers = Employee::where('employee_type_id', $this->SELLER_TYPE)
            ->get()
            ->map(function ($seller) {
                return StringHelper::convertKeysToCamel($seller->toArray());
            });

        return Inertia::render('tours/tours.edit', [
            'tour' => StringHelper::convertKeysToCamel($tour->toArray()),
            'drivers' => $drivers->toArray(),
            'guiders' => $guiders->toArray(),
            'sellers' => $sellers->toArray(),
        ])->with('notification', session()->pull('notification'));
    }

    public function destroy(Tour $tour)
    {
        DB::transaction(function () use ($tour) {
            foreach ($tour->reservations as $reservation) {
                $reservation->reservedSeats()->delete();
                $reservation->reservationItems()->delete();
                if ($reservation->electronicTicket) {
                    $reservation->electronicTicket->delete();
                }
                $reservation->delete();
            }

            $tour->delete();
        });

        return redirect()->route('tours')->with('notification', [
            'type' => 'success',
            'message' => 'Salida eliminada exitosamente.',
        ]);
    }

    public function update(Request $request, Tour $tour)
    {
        $driverId = is_array($request['driver']) ? ($request['driver']['id'] ?? null) : $request['driver'];
        $guiderId = is_array($request['guider']) ? ($request['guider']['id'] ?? null) : $request['guider'];

        $tour->update([
            'date' => $request['date'],
            'departure_time' => $request['departureTime'],
            'arrival_time' => $request['arrivalTime'],
            'duration' => $request['duration'] ?? null,
            'driver_id' => $driverId,
            'guider_id' => $guiderId,
        ]);

        return redirect()->route('tours.edit', $tour->id);
    }
}
