<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use App\Models\Reservation;
use App\Models\ReservedSeat;
use App\Models\Tour;
use App\Models\ElectronicTicket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $now = now();
        $currentYear = $now->year;
        $currentMonth = $now->month;
        $todayDate = $now->format('Y-m-d');
        $monthLabel = ucfirst($now->translatedFormat('F Y'));

        // 1. Current Month KPIs
        $thisMonthRevenue = (float) ElectronicTicket::whereYear('issued_at', $currentYear)
            ->whereMonth('issued_at', $currentMonth)
            ->sum('total_amount');
        if ($thisMonthRevenue == 0) {
            $thisMonthRevenue = (float) Reservation::whereYear('created_at', $currentYear)
                ->whereMonth('created_at', $currentMonth)
                ->sum('total_selling_price');
        }

        $thisMonthReservations = Reservation::whereYear('created_at', $currentYear)
            ->whereMonth('created_at', $currentMonth)
            ->count();

        $thisMonthSeatsSold = ReservedSeat::whereHas('reservation', function ($query) use ($currentYear, $currentMonth) {
            $query->whereYear('created_at', $currentYear)
                ->whereMonth('created_at', $currentMonth);
        })->count();

        $thisMonthTours = Tour::whereYear('date', $currentYear)
            ->whereMonth('date', $currentMonth)
            ->count();

        $thisMonthTickets = ElectronicTicket::whereYear('issued_at', $currentYear)
            ->whereMonth('issued_at', $currentMonth)
            ->count();

        $thisMonthAvgPrice = $thisMonthReservations > 0 ? round($thisMonthRevenue / $thisMonthReservations, 2) : 0;
        $thisMonthOccupancy = $thisMonthTours > 0 ? round(($thisMonthSeatsSold / ($thisMonthTours * 64)) * 100, 1) : 0;

        // 2. All-Time (Histórico Total) KPIs
        $totalRevenue = (float) ElectronicTicket::sum('total_amount');
        if ($totalRevenue == 0) {
            $totalRevenue = (float) Reservation::sum('total_selling_price');
        }

        $totalReservations = Reservation::count();
        $totalSeatsSold = ReservedSeat::count();
        $totalTours = Tour::count();
        $totalTickets = ElectronicTicket::count();

        $averageTicketPrice = $totalReservations > 0 ? round($totalRevenue / $totalReservations, 2) : 0;
        $averageOccupancyPercent = $totalTours > 0 ? round(($totalSeatsSold / ($totalTours * 64)) * 100, 1) : 0;

        // 3. Today KPIs
        $todayRevenue = (float) Reservation::whereDate('created_at', $todayDate)->sum('total_selling_price');
        $todayReservations = Reservation::whereDate('created_at', $todayDate)->count();
        $todaySeatsSold = ReservedSeat::whereHas('reservation', function ($q) use ($todayDate) {
            $q->whereDate('created_at', $todayDate);
        })->count();
        $todayTours = Tour::whereDate('date', $todayDate)->count();

        // 4. Monthly Revenue & Occupancy Breakdown (Last 6 Months)
        $monthlyRevenue = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $monthName = $date->translatedFormat('M Y');

            $revenue = (float) Reservation::whereYear('created_at', $date->year)
                ->whereMonth('created_at', $date->month)
                ->sum('total_selling_price');

            $toursCount = Tour::whereYear('date', $date->year)
                ->whereMonth('date', $date->month)
                ->count();

            $reservationsCount = Reservation::whereYear('created_at', $date->year)
                ->whereMonth('created_at', $date->month)
                ->count();

            $monthlyRevenue[] = [
                'month' => ucfirst($monthName),
                'revenue' => $revenue,
                'tours' => $toursCount,
                'reservations' => $reservationsCount,
            ];
        }

        // 5. Sellers Performance Ranking
        $sellersRanking = Employee::where('employee_type_id', 3) // Seller
            ->get()
            ->map(function ($seller) {
                $reservations = Reservation::where('seller_id', $seller->id)->get();
                $totalRevenue = (float) $reservations->sum('total_selling_price');
                $seatsSold = ReservedSeat::whereIn('reservation_id', $reservations->pluck('id'))->count();

                return [
                    'id' => $seller->id,
                    'name' => trim("{$seller->first_name} {$seller->last_name}"),
                    'dni' => $seller->dni,
                    'phone' => $seller->phone,
                    'reservationsCount' => $reservations->count(),
                    'seatsSold' => $seatsSold,
                    'totalRevenue' => $totalRevenue,
                ];
            })
            ->sortByDesc('totalRevenue')
            ->values()
            ->toArray();

        // 6. Drivers & Guiders Operations Ranking
        $driversRanking = Employee::where('employee_type_id', 2) // Driver
            ->get()
            ->map(function ($driver) {
                $tours = Tour::where('driver_id', $driver->id)->with('reservations.reservedSeats')->get();
                $passengersCount = 0;
                foreach ($tours as $tour) {
                    foreach ($tour->reservations as $res) {
                        $passengersCount += $res->reservedSeats->count();
                    }
                }
                return [
                    'id' => $driver->id,
                    'name' => trim("{$driver->first_name} {$driver->last_name}"),
                    'toursCount' => $tours->count(),
                    'passengersCount' => $passengersCount,
                ];
            })
            ->sortByDesc('toursCount')
            ->values()
            ->toArray();

        $guidersRanking = Employee::where('employee_type_id', 1) // Guider
            ->get()
            ->map(function ($guider) {
                $tours = Tour::where('guider_id', $guider->id)->with('reservations.reservedSeats')->get();
                $passengersCount = 0;
                foreach ($tours as $tour) {
                    foreach ($tour->reservations as $res) {
                        $passengersCount += $res->reservedSeats->count();
                    }
                }
                return [
                    'id' => $guider->id,
                    'name' => trim("{$guider->first_name} {$guider->last_name}"),
                    'toursCount' => $tours->count(),
                    'passengersCount' => $passengersCount,
                ];
            })
            ->sortByDesc('toursCount')
            ->values()
            ->toArray();

        // 7. Top Customers Ranking
        $topCustomers = Reservation::select(
                'customer_dni',
                'customer_first_name',
                'customer_last_name',
                'customer_phone',
                DB::raw('COUNT(*) as total_reservations'),
                DB::raw('SUM(total_selling_price) as total_spent')
            )
            ->groupBy('customer_dni', 'customer_first_name', 'customer_last_name', 'customer_phone')
            ->orderByDesc('total_spent')
            ->limit(10)
            ->get()
            ->map(function ($row) {
                return [
                    'dni' => $row->customer_dni ?? 'N/A',
                    'name' => trim("{$row->customer_first_name} {$row->customer_last_name}"),
                    'phone' => $row->customer_phone ?? 'N/A',
                    'reservationsCount' => (int) $row->total_reservations,
                    'totalSpent' => (float) $row->total_spent,
                ];
            })
            ->toArray();

        return Inertia::render('reports/reports', [
            'periodLabel' => $monthLabel,
            'kpis' => [
                'currentMonth' => [
                    'revenue' => $thisMonthRevenue,
                    'reservations' => $thisMonthReservations,
                    'seatsSold' => $thisMonthSeatsSold,
                    'tours' => $thisMonthTours,
                    'tickets' => $thisMonthTickets,
                    'avgPrice' => $thisMonthAvgPrice,
                    'occupancy' => $thisMonthOccupancy,
                ],
                'allTime' => [
                    'revenue' => $totalRevenue,
                    'reservations' => $totalReservations,
                    'seatsSold' => $totalSeatsSold,
                    'tours' => $totalTours,
                    'tickets' => $totalTickets,
                    'avgPrice' => $averageTicketPrice,
                    'occupancy' => $averageOccupancyPercent,
                ],
                'today' => [
                    'revenue' => $todayRevenue,
                    'reservations' => $todayReservations,
                    'seatsSold' => $todaySeatsSold,
                    'tours' => $todayTours,
                ],
            ],
            'monthlyRevenue' => $monthlyRevenue,
            'sellersRanking' => $sellersRanking,
            'driversRanking' => $driversRanking,
            'guidersRanking' => $guidersRanking,
            'topCustomers' => $topCustomers,
        ]);
    }
}
