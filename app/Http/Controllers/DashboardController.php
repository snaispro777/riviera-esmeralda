<?php

namespace App\Http\Controllers;

use App\Helpers\CommissionHelper;
use App\Models\Employee;
use App\Models\Tour;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $today = Carbon::today('America/Lima');
        $startOfMonth = $today->copy()->startOfMonth();
        $endOfMonth = $today->copy()->endOfMonth();

        // 1. Salidas de hoy y calculo de retención
        $todayToursRaw = Tour::whereDate('date', $today)
            ->with(['reservations.reservedSeats', 'reservations.seller'])
            ->get();

        $todayCompanyRetention = 0.0;
        $todaySellerEarnings = 0.0;

        foreach ($todayToursRaw as $tour) {
            foreach ($tour->reservations as $reservation) {
                $seller = $reservation->seller;
                $configuredRetention = $seller ? (float) ($seller->company_retention ?? CommissionHelper::DEFAULT_MIN_RETENTION) : CommissionHelper::DEFAULT_MIN_RETENTION;
                $seatsCount = $reservation->reservedSeats->count();
                $sellingPrice = (float) $reservation->total_selling_price;

                $calc = CommissionHelper::calculateRetention($configuredRetention, $sellingPrice, $seatsCount);
                $todayCompanyRetention += $calc['companyRetention'];
                $todaySellerEarnings += $calc['sellerEarnings'];
            }
        }

        $todayTours = $todayToursRaw->map(function ($tour) {
            $reservedSeatsCount = $tour->reservations->flatMap->reservedSeats->count();
            $totalAmount = (float) $tour->reservations->sum('total_selling_price');

            return [
                'id' => $tour->id,
                'date' => $tour->date,
                'departureTime' => $tour->departure_time,
                'duration' => $tour->duration,
                'capacity' => 42,
                'reservedSeatsCount' => $reservedSeatsCount,
                'totalAmount' => $totalAmount,
                'reservationsCount' => $tour->reservations->count(),
            ];
        });

        // 2. Comparación con la semana anterior
        $lastWeekSameDay = $today->copy()->subWeek();
        $lastWeekTours = Tour::whereDate('date', $lastWeekSameDay)->with('reservations')->get();
        $lastWeekRevenue = (float) $lastWeekTours->flatMap->reservations->sum('total_selling_price');

        // 3. Resumen del mes y retención acumulada
        $monthTours = Tour::whereBetween('date', [$startOfMonth, $endOfMonth])
            ->with(['reservations.reservedSeats', 'reservations.seller'])
            ->get();

        $monthCompanyRetention = 0.0;
        foreach ($monthTours as $tour) {
            foreach ($tour->reservations as $reservation) {
                $seller = $reservation->seller;
                $configuredRetention = $seller ? (float) ($seller->company_retention ?? CommissionHelper::DEFAULT_MIN_RETENTION) : CommissionHelper::DEFAULT_MIN_RETENTION;
                $seatsCount = $reservation->reservedSeats->count();
                $sellingPrice = (float) $reservation->total_selling_price;

                $calc = CommissionHelper::calculateRetention($configuredRetention, $sellingPrice, $seatsCount);
                $monthCompanyRetention += $calc['companyRetention'];
            }
        }

        $totalRevenueToday = (float) $todayTours->sum('totalAmount');

        $todayMetrics = [
            'totalRevenue' => $totalRevenueToday,
            'companyRetention' => round($todayCompanyRetention, 2),
            'sellerEarnings' => round($todaySellerEarnings, 2),
            'totalReservedSeats' => (int) $todayTours->sum('reservedSeatsCount'),
            'totalCapacity' => (int) $todayTours->sum('capacity'),
            'occupancyRate' => $todayTours->sum('capacity') > 0
                ? round(($todayTours->sum('reservedSeatsCount') / $todayTours->sum('capacity')) * 100, 1)
                : 0,
            'monthRevenue' => (float) $monthTours->flatMap->reservations->sum('total_selling_price'),
            'monthCompanyRetention' => round($monthCompanyRetention, 2),
            'monthToursCount' => (int) $monthTours->count(),
            'revenueDiff' => round($totalRevenueToday - $lastWeekRevenue, 2),
        ];

        $monthMetrics = [
            'totalRevenue' => (float) $monthTours->flatMap->reservations->sum('total_selling_price'),
            'toursCount' => (int) $monthTours->count(),
            'totalReservedSeats' => (int) $monthTours->flatMap->reservations->sum(function ($r) {
                return $r->reservedSeats->count();
            }),
            'averageOccupancy' => $monthTours->count() > 0 ? 75 : 0,
        ];

        // 5. Rendimiento de vendedores (Mes actual)
        $sellersPerformance = Employee::where('employee_type_id', 3) // SELLER_TYPE
            ->with(['sales' => function ($query) use ($startOfMonth, $endOfMonth) {
                $query->whereHas('tour', function ($q) use ($startOfMonth, $endOfMonth) {
                    $q->whereBetween('date', [$startOfMonth, $endOfMonth]);
                })->with('reservedSeats');
            }])
            ->get()
            ->map(function ($seller) {
                $totalRevenue = $seller->sales->sum('total_selling_price');
                $seatsSold = $seller->sales->flatMap->reservedSeats->count();

                return [
                    'id' => $seller->id,
                    'name' => trim("{$seller->first_name} {$seller->last_name}"),
                    'revenue' => $totalRevenue,
                    'seatsSold' => $seatsSold,
                    'reservationsCount' => $seller->sales->count(),
                ];
            })
            ->sortByDesc('revenue')
            ->values();

        // 6. Rendimiento real de los últimos 7 días
        $last7DaysPerformance = collect(range(6, 0))->map(function ($daysAgo) use ($today) {
            $date = $today->copy()->subDays($daysAgo);
            $toursOfDay = Tour::whereDate('date', $date)
                ->with(['reservations.reservedSeats'])
                ->get();

            $dayRevenue = (float) $toursOfDay->flatMap->reservations->sum('total_selling_price');
            $reservedSeats = (int) $toursOfDay->flatMap->reservations->flatMap->reservedSeats->count();
            $totalCapacity = $toursOfDay->count() * 42;

            $occupancy = $totalCapacity > 0 ? round(($reservedSeats / $totalCapacity) * 100, 1) : 0;

            return [
                'date' => $date->toDateString(),
                'name' => ucfirst(trim($date->locale('es')->isoFormat('DD MMM'), '.')),
                'income' => round($dayRevenue, 2),
                'occupancy' => $occupancy,
            ];
        })->values();

        return Inertia::render('dashboard', [
            'todayTours' => $todayTours,
            'todayMetrics' => $todayMetrics,
            'monthMetrics' => $monthMetrics,
            'sellersPerformance' => $sellersPerformance,
            'last7DaysPerformance' => $last7DaysPerformance,
            'serverDate' => $today->toDateString(),
        ]);
    }
}
