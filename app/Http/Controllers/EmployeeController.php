<?php

namespace App\Http\Controllers;

use App\Helpers\StringHelper;
use App\Models\Employee;
use App\Models\EmployeeType;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class EmployeeController extends Controller
{
    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 10);
        $page = $request->input('page', 1);
        $startDate = $request->input('startDate');
        $endDate = $request->input('endDate');

        $query = Employee::with('employeeType');

        // Si vienen fechas, aplicar filtro
        if ($startDate && $endDate) {
            $query->whereBetween('created_at', [$startDate.' 00:00:00', $endDate.' 23:59:59']);
        }

        $employeesPaginated = $query->orderBy('id', 'desc')->paginate($perPage, ['*'], 'page', $page);

        $employeesFormatted = $employeesPaginated->getCollection()->map(function ($employee) {
            $employeeArray = StringHelper::convertKeysToCamel($employee->toArray());

            if ($employee->employeeType) {
                $employeeTypeArray = StringHelper::convertKeysToCamel($employee->employeeType->toArray());
                foreach ($employeeTypeArray as $key => $value) {
                    $employeeArray['employeeType'.ucfirst($key)] = $value;
                }
            }

            return $employeeArray;
        });

        $employeeTypes = EmployeeType::all();

        return Inertia::render('employees/employees',
            [
                'employees' => $employeesFormatted,
                'pagination' => [
                    'currentPage' => $employeesPaginated->currentPage(),
                    'perPage' => $employeesPaginated->perPage(),
                    'total' => $employeesPaginated->total(),
                    'lastPage' => $employeesPaginated->lastPage(),
                    'from' => $employeesPaginated->firstItem(),
                    'to' => $employeesPaginated->lastItem(),
                ],
                'employeeTypes' => $employeeTypes,
            ]);
    }

    public function create(Request $request)
    {

        $request->validate([
            'firstName' => 'required|string|max:255',
            'lastName' => 'required|string|max:255',
            'dni' => [
                'required', 'string', 'max:20',
                Rule::unique('employees', 'dni')->whereNull('deleted_at'),
            ],
            'email' => [
                'required', 'email', 'max:255',
                Rule::unique('employees', 'email')->whereNull('deleted_at'),
            ],
            'cellphone' => 'required|string|max:20',
            'employeeTypeId' => 'required|exists:employee_types,id',
            'companyRetention' => 'nullable|numeric|min:0',
        ]);

        $typeId = (int) $request->input('employeeTypeId');
        $retention = ($typeId === 1) ? 0.00 : ($request->input('companyRetention') !== null ? (float) $request->input('companyRetention') : 20.00);

        Employee::create([
            'first_name' => $request->input('firstName'),
            'last_name' => $request->input('lastName'),
            'dni' => $request->input('dni'),
            'email' => $request->input('email'),
            'cellphone' => $request->input('cellphone'),
            'employee_type_id' => $request->input('employeeTypeId'),
            'company_retention' => $retention,
        ]);

        return redirect()->route('employees');
    }

    public function edit(Employee $employee)
    {

        return Inertia::render('employees/employees', [
            'employee' => $employee,
        ]);
    }

    public function destroy(Employee $employee)
    {
        $employee->delete();

        return redirect()->route('employees')->with('notification', [
            'type' => 'success',
            'message' => 'Empleado eliminado exitosamente!',
        ]);
    }

    public function update(Request $request, Employee $employee)
    {
        $request->validate([
            'firstName' => 'required|string|max:255',
            'lastName' => 'required|string|max:255',
            'dni' => [
                'required', 'string', 'max:20',
                Rule::unique('employees', 'dni')->whereNull('deleted_at')->ignore($employee->id),
            ],
            'email' => [
                'required', 'email', 'max:255',
                Rule::unique('employees', 'email')->whereNull('deleted_at')->ignore($employee->id),
            ],
            'cellphone' => 'required|string|max:20',
            'employeeTypeId' => 'required|exists:employee_types,id',
            'companyRetention' => 'nullable|numeric|min:0',
        ]);

        $typeId = (int) $request->input('employeeTypeId');
        $retention = ($typeId === 1) ? 0.00 : ($request->input('companyRetention') !== null ? (float) $request->input('companyRetention') : 20.00);

        $employee->update([
            'first_name' => $request->firstName,
            'last_name' => $request->lastName,
            'dni' => $request->dni,
            'email' => $request->email,
            'cellphone' => $request->cellphone,
            'employee_type_id' => $request->employeeTypeId,
            'company_retention' => $retention,
        ]);

        return redirect()->route('employees');
    }
}
