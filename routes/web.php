<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\LogoController;
use App\Http\Controllers\TourController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\ElectronicTicketController;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

use App\Http\Controllers\LicenseController;

Route::inertia('/', 'auth/login', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('license/expired', [LicenseController::class, 'expired'])->name('license.expired');
    Route::post('license/activate', [LicenseController::class, 'activate'])->name('license.activate');
    Route::get('license/installation-id', [LicenseController::class, 'getInstallationId'])->name('license.installation_id');
});

Route::middleware(['auth', 'verified', 'license'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('calendar', [CalendarController::class, 'index'])->name('calendar');

    // Tours REST routes
    Route::get('tours', [TourController::class, 'index'])->name('tours');
    Route::post('tours', [TourController::class, 'store'])->name('tours.store');
    Route::get('tours/{tour}/commissions', [TourController::class, 'commissions'])->name('tours.commissions');
    Route::get('tours/{tour}/edit', [TourController::class, 'edit'])->name('tours.edit');
    Route::put('tours/{tour}', [TourController::class, 'update'])->name('tours.update');
    Route::delete('tours/{tour}', [TourController::class, 'destroy'])->name('tours.destroy');

    // Employees
    Route::get('employees', [EmployeeController::class, 'index'])->name('employees');
    Route::post('employees', [EmployeeController::class, 'create'])->name('employees.store');
    Route::put('employees/{employee}', [EmployeeController::class, 'update'])->name('employees.update');
    Route::delete('employees/{employee}', [EmployeeController::class, 'destroy'])->name('employees.destroy');

    // Customers
    Route::get('customers', [CustomerController::class, 'index'])->name('customers');
    Route::post('customers', [CustomerController::class, 'store'])->name('customers.store');
    Route::put('customers/{customer}', [CustomerController::class, 'update'])->name('customers.update');
    Route::delete('customers/{customer}', [CustomerController::class, 'destroy'])->name('customers.destroy');

    // Reservations
    Route::post('reservations', [ReservationController::class, 'store'])->name('reservations.store');
    Route::put('reservations/{reservation}', [ReservationController::class, 'update'])->name('reservations.update');
    Route::delete('reservations/{reservation}', [ReservationController::class, 'destroy'])->name('reservations.destroy');

    // Electronic Tickets (read-only)
    Route::get('tickets', [ElectronicTicketController::class, 'index'])->name('tickets');
    Route::get('tickets/{electronicTicket}', [ElectronicTicketController::class, 'show'])->name('tickets.show');

    // Reports
    Route::get('reports', [\App\Http\Controllers\ReportController::class, 'index'])->name('reports');

    // Logo y Título de Planilla
    Route::post('logo/upload', [LogoController::class, 'upload'])->name('logo.upload');
    Route::post('seating-header/upload', [LogoController::class, 'uploadSeatingHeader'])->name('seating-header.upload');
});

require __DIR__.'/settings.php';
