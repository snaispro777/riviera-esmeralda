<?php

use App\Models\Employee;
use App\Models\EmployeeType;
use App\Models\User;
use Carbon\Carbon;
use Inertia\Testing\AssertableInertia as Assert;

test('unauthenticated users cannot access employee endpoints', function () {
    $employeeType = EmployeeType::create(['name' => 'Guider']);
    $employee = Employee::create([
        'first_name' => 'Juan',
        'last_name' => 'Perez',
        'dni' => '12345678',
        'email' => 'juan@example.com',
        'cellphone' => '987654321',
        'employee_type_id' => $employeeType->id,
    ]);

    $this->get(route('employees'))->assertRedirect(route('login'));
    $this->post(route('employees.store'), [])->assertRedirect(route('login'));
    $this->put(route('employees.update', $employee), [])->assertRedirect(route('login'));
    $this->delete(route('employees.destroy', $employee))->assertRedirect(route('login'));
});

test('admin can list employees with pagination and filter by date range', function () {
    $admin = User::factory()->create();
    $employeeType = EmployeeType::create(['name' => 'Guider']);

    Carbon::setTestNow('2026-05-15 10:00:00');
    $emp1 = Employee::create([
        'first_name' => 'Ana',
        'last_name' => 'Torres',
        'dni' => '20000001',
        'email' => 'ana@example.com',
        'cellphone' => '900000001',
        'employee_type_id' => $employeeType->id,
    ]);

    Carbon::setTestNow('2026-07-20 10:00:00');
    $emp2 = Employee::create([
        'first_name' => 'Beatriz',
        'last_name' => 'Castro',
        'dni' => '20000002',
        'email' => 'beatriz@example.com',
        'cellphone' => '900000002',
        'employee_type_id' => $employeeType->id,
    ]);
    Carbon::setTestNow();

    // Request without filters
    $response = $this->actingAs($admin)->get(route('employees', ['per_page' => 10, 'page' => 1]));
    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('employees/employees')
            ->has('employees', 2)
            ->has('employeeTypes')
        );

    // Request with date range filtering (only includes emp1 in May 2026)
    $filteredResponse = $this->actingAs($admin)->get(route('employees', [
        'startDate' => '2026-05-01',
        'endDate' => '2026-05-31',
    ]));

    $filteredResponse->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('employees/employees')
            ->has('employees', 1)
            ->where('employees.0.dni', '20000001')
        );
});

test('admin can create an employee successfully', function () {
    $admin = User::factory()->create();
    $employeeType = EmployeeType::create(['name' => 'Driver']);

    $response = $this->actingAs($admin)->post(route('employees.store'), [
        'firstName' => 'Gabriel',
        'lastName' => 'Morales',
        'dni' => '45678901',
        'email' => 'gabriel@riviera.com',
        'cellphone' => '911223344',
        'employeeTypeId' => $employeeType->id,
        'companyRetention' => 15.50,
    ]);

    $response->assertRedirect(route('employees'));

    $this->assertDatabaseHas('employees', [
        'first_name' => 'Gabriel',
        'last_name' => 'Morales',
        'dni' => '45678901',
        'email' => 'gabriel@riviera.com',
        'cellphone' => '911223344',
        'employee_type_id' => $employeeType->id,
        'company_retention' => 15.50,
    ]);
});

test('validation prevents creating employee with duplicate DNI or email', function () {
    $admin = User::factory()->create();
    $employeeType = EmployeeType::create(['name' => 'Seller']);

    Employee::create([
        'first_name' => 'Esteban',
        'last_name' => 'Quispe',
        'dni' => '77889900',
        'email' => 'esteban@riviera.com',
        'cellphone' => '955443322',
        'employee_type_id' => $employeeType->id,
    ]);

    $response = $this->actingAs($admin)->post(route('employees.store'), [
        'firstName' => 'Otro',
        'lastName' => 'Nombre',
        'dni' => '77889900',
        'email' => 'esteban@riviera.com',
        'cellphone' => '999111222',
        'employeeTypeId' => $employeeType->id,
    ]);

    $response->assertSessionHasErrors(['dni', 'email']);
});

test('validation requires mandatory fields when creating employee', function () {
    $admin = User::factory()->create();

    $response = $this->actingAs($admin)->post(route('employees.store'), []);

    $response->assertSessionHasErrors([
        'firstName',
        'lastName',
        'dni',
        'email',
        'cellphone',
        'employeeTypeId',
    ]);
});

test('admin can update employee details and preserve unchanged unique fields', function () {
    $admin = User::factory()->create();
    $driverType = EmployeeType::create(['name' => 'Driver']);
    $sellerType = EmployeeType::create(['name' => 'Seller']);

    $employee = Employee::create([
        'first_name' => 'Fernando',
        'last_name' => 'Herrera',
        'dni' => '88887777',
        'email' => 'fernando@riviera.com',
        'cellphone' => '987000111',
        'employee_type_id' => $driverType->id,
    ]);

    $response = $this->actingAs($admin)->put(route('employees.update', $employee), [
        'firstName' => 'Fernando Jose',
        'lastName' => 'Herrera Gomez',
        'dni' => '88887777', // Same DNI, should pass unique ignore rule
        'email' => 'fernando@riviera.com', // Same email
        'cellphone' => '987999888',
        'employeeTypeId' => $sellerType->id,
        'companyRetention' => 20.00,
    ]);

    $response->assertRedirect(route('employees'));

    $employee->refresh();
    expect($employee->first_name)->toBe('Fernando Jose')
        ->and($employee->last_name)->toBe('Herrera Gomez')
        ->and($employee->cellphone)->toBe('987999888')
        ->and($employee->employee_type_id)->toBe($sellerType->id)
        ->and($employee->company_retention)->toBe(20.00);
});

test('validation fails when updating employee with another employee\'s DNI or email', function () {
    $admin = User::factory()->create();
    $type = EmployeeType::create(['name' => 'Guider']);

    $emp1 = Employee::create([
        'first_name' => 'User1',
        'last_name' => 'Last1',
        'dni' => '11111111',
        'email' => 'user1@riviera.com',
        'cellphone' => '900000001',
        'employee_type_id' => $type->id,
    ]);

    $emp2 = Employee::create([
        'first_name' => 'User2',
        'last_name' => 'Last2',
        'dni' => '22222222',
        'email' => 'user2@riviera.com',
        'cellphone' => '900000002',
        'employee_type_id' => $type->id,
    ]);

    $response = $this->actingAs($admin)->put(route('employees.update', $emp2), [
        'firstName' => 'User2 Updated',
        'lastName' => 'Last2',
        'dni' => '11111111', // Belongs to emp1
        'email' => 'user1@riviera.com', // Belongs to emp1
        'cellphone' => '900000002',
        'employeeTypeId' => $type->id,
    ]);

    $response->assertSessionHasErrors(['dni', 'email']);
});

test('admin can delete an employee', function () {
    $admin = User::factory()->create();
    $type = EmployeeType::create(['name' => 'Guider']);

    $employee = Employee::create([
        'first_name' => 'Para',
        'last_name' => 'Eliminar',
        'dni' => '99990000',
        'email' => 'eliminar@riviera.com',
        'cellphone' => '911000999',
        'employee_type_id' => $type->id,
    ]);

    $response = $this->actingAs($admin)->delete(route('employees.destroy', $employee));

    $response->assertRedirect(route('employees'))
        ->assertSessionHas('notification', [
            'type' => 'success',
            'message' => 'Empleado eliminado exitosamente!',
        ]);

    $this->assertSoftDeleted('employees', ['id' => $employee->id]);
});
