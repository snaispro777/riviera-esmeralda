<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Employee extends Model
{
    use SoftDeletes;
    protected $fillable = [
        'first_name',
        'last_name',
        'dni',
        'email',
        'cellphone',
        'employee_type_id',
        'company_retention',
    ];

    protected $attributes = [
        'company_retention' => 20.00,
    ];

    protected $casts = [
        'company_retention' => 'float',
    ];

    public function employeeType(): BelongsTo
    {
        return $this->belongsTo(EmployeeType::class);
    }

    public function sales()
    {
        return $this->hasMany(Reservation::class, 'seller_id');
    }

    public function getNameAttribute()
    {
        return "{$this->first_name} {$this->last_name}";
    }
}
