<?php

namespace App\Http\Controllers\Settings;

use App\Helpers\StringHelper;
use App\Http\Controllers\Controller;
use App\Models\CompanySetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CompanySettingController extends Controller
{
    public function edit(): Response
    {
        $setting = CompanySetting::getSettings();
        $companyFormatted = StringHelper::convertKeysToCamel($setting->toArray());

        return Inertia::render('settings/company', [
            'company' => $companyFormatted,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'businessName' => 'required|string|max:255',
            'ruc' => 'required|string|max:20',
            'ownerName' => 'required|string|max:255',
            'businessType' => 'required|string|max:255',
            'address' => 'required|string|max:500',
            'phone' => 'required|string|max:50',
            'secondaryPhone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'receiptPolicies' => 'nullable|string',
        ]);

        $setting = CompanySetting::getSettings();
        $setting->update([
            'name' => $validated['name'],
            'business_name' => $validated['businessName'],
            'ruc' => $validated['ruc'],
            'owner_name' => $validated['ownerName'],
            'business_type' => $validated['businessType'],
            'address' => $validated['address'],
            'phone' => $validated['phone'],
            'secondary_phone' => $validated['secondaryPhone'] ?? null,
            'email' => $validated['email'] ?? null,
            'receipt_policies' => $validated['receiptPolicies'] ?? null,
        ]);

        return back()->with('status', 'company-updated');
    }
}
