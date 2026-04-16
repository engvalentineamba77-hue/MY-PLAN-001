<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class FinanceController extends Controller
{
    private function getSetting(string $key, mixed $default = 0): mixed
    {
        $row = DB::table('settings')->where('key', $key)->first();
        return $row ? (float) $row->value : $default;
    }

    private function setSetting(string $key, mixed $value): void
    {
        $exists = DB::table('settings')->where('key', $key)->exists();
        if ($exists) {
            DB::table('settings')->where('key', $key)->update([
                'value'      => $value,
                'updated_at' => now(),
            ]);
        } else {
            DB::table('settings')->insert([
                'key'        => $key,
                'value'      => $value,
                'type'       => 'number',
                'public'     => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function summary(): JsonResponse
    {
        $income    = $this->getSetting('monthly_income');
        $expenses  = $this->getSetting('monthly_expenses');
        $efCurrent = $this->getSetting('emergency_fund_current');
        $vfCurrent = $this->getSetting('venue_fund_current');
        $efTarget  = $this->getSetting('emergency_fund_target', 1380000);
        $vfTarget  = $this->getSetting('venue_fund_target', 15000000);

        $monthlySavings = max(0, $income - $expenses);
        $savingsRate    = $income > 0 ? round(($monthlySavings / $income) * 100, 1) : 0;

        return response()->json([
            'emergency_fund' => [
                'current'  => $efCurrent,
                'target'   => $efTarget,
                'currency' => 'NGN',
                'percent'  => $efTarget > 0 ? round(($efCurrent / $efTarget) * 100, 1) : 0,
            ],
            'venue_fund' => [
                'current'  => $vfCurrent,
                'target'   => $vfTarget,
                'currency' => 'NGN',
                'percent'  => $vfTarget > 0 ? round(($vfCurrent / $vfTarget) * 100, 1) : 0,
            ],
            'monthly_income'   => $income,
            'monthly_expenses' => $expenses,
            'monthly_savings'  => $monthlySavings,
            'savings_rate'     => $savingsRate,
            'projections'      => [
                ['month' => 1,  'projected_savings' => $monthlySavings * 1],
                ['month' => 3,  'projected_savings' => $monthlySavings * 3],
                ['month' => 6,  'projected_savings' => $monthlySavings * 6],
                ['month' => 12, 'projected_savings' => $monthlySavings * 12],
            ],
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'emergency_fund_current' => 'nullable|numeric|min:0',
            'venue_fund_current'     => 'nullable|numeric|min:0',
            'emergency_fund_target'  => 'nullable|numeric|min:0',
            'venue_fund_target'      => 'nullable|numeric|min:0',
            'monthly_income'         => 'nullable|numeric|min:0',
            'monthly_expenses'       => 'nullable|numeric|min:0',
        ]);

        foreach ($validated as $key => $value) {
            if (!is_null($value)) {
                $this->setSetting($key, $value);
            }
        }

        return $this->summary();
    }
}
