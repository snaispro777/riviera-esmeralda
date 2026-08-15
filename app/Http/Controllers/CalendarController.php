<?php

namespace App\Http\Controllers;

use App\Models\Tour;
use App\Helpers\StringHelper;
use App\Helpers\HolidayHelper;
use Inertia\Inertia;
use Illuminate\Http\Request;

class CalendarController extends Controller
{
    public function index()
    {
        $startDate = '2026-01-01';
        $endDate = now()->addYears(2)->format('Y-m-d'); // Extendemos para ver feriados futuros

        $tours = Tour::where('date', '>=', $startDate)
            ->with(['reservations'])
            ->orderBy('date', 'asc')
            ->get()
            ->map(function ($tour) {
                return StringHelper::convertKeysToCamel($tour->toArray());
            });

        $holidays = HolidayHelper::getHolidaysInRange($startDate, $endDate);

        return Inertia::render('calendar/calendar', [
            'tours' => $tours,
            'holidays' => $holidays,
        ]);
    }
}
