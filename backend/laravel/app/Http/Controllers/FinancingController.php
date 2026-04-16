<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class FinancingController extends Controller
{
    public function index(): JsonResponse
    {
        $lois = DB::table('financing_lois')
            ->join('users', 'financing_lois.created_by', '=', 'users.id')
            ->select('financing_lois.*', 'users.name as created_by_name')
            ->orderBy('financing_lois.created_at', 'desc')
            ->get();

        $totalRequested = $lois->sum('amount_requested');
        $totalApproved  = $lois->where('status', 'approved')->sum('amount_approved');

        return response()->json([
            'data' => $lois,
            'meta' => [
                'total'            => $lois->count(),
                'total_requested'  => $totalRequested,
                'total_approved'   => $totalApproved,
                'pre_approved'     => $lois->where('status', 'pre_approved')->count(),
                'approved'         => $lois->where('status', 'approved')->count(),
                'pending'          => $lois->whereIn('status', ['prospect','contacted','application_submitted'])->count(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'institution_name'  => 'required|string|max:255',
            'contact_name'      => 'nullable|string',
            'contact_email'     => 'nullable|email',
            'contact_phone'     => 'nullable|string',
            'type'              => 'required|in:bank_loan,investor,grant,crowdfunding,personal,other',
            'status'            => 'in:prospect,contacted,application_submitted,pre_approved,approved,rejected,withdrawn',
            'amount_requested'  => 'nullable|numeric|min:0',
            'amount_approved'   => 'nullable|numeric|min:0',
            'interest_rate'     => 'nullable|numeric|min:0|max:100',
            'term_months'       => 'nullable|integer|min:1',
            'application_date'  => 'nullable|date',
            'decision_date'     => 'nullable|date',
            'notes'             => 'nullable|string',
        ]);

        $id = DB::table('financing_lois')->insertGetId(array_merge($validated, [
            'created_by' => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return response()->json(DB::table('financing_lois')->find($id), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $loi = DB::table('financing_lois')->find($id);
        if (!$loi) return response()->json(['message' => 'LOI not found'], 404);

        $validated = $request->validate([
            'institution_name' => 'sometimes|string|max:255',
            'contact_name'     => 'nullable|string',
            'contact_email'    => 'nullable|email',
            'contact_phone'    => 'nullable|string',
            'type'             => 'sometimes|in:bank_loan,investor,grant,crowdfunding,personal,other',
            'status'           => 'sometimes|in:prospect,contacted,application_submitted,pre_approved,approved,rejected,withdrawn',
            'amount_requested' => 'nullable|numeric|min:0',
            'amount_approved'  => 'nullable|numeric|min:0',
            'interest_rate'    => 'nullable|numeric|min:0|max:100',
            'term_months'      => 'nullable|integer|min:1',
            'application_date' => 'nullable|date',
            'decision_date'    => 'nullable|date',
            'notes'            => 'nullable|string',
        ]);

        DB::table('financing_lois')->where('id', $id)->update(array_merge($validated, ['updated_at' => now()]));
        return response()->json(DB::table('financing_lois')->find($id));
    }

    public function destroy(int $id): JsonResponse
    {
        DB::table('financing_lois')->delete($id);
        return response()->json(null, 204);
    }

    /** Phase 3 summary — used by the dashboard */
    public function phase3Summary(): JsonResponse
    {
        $settings = DB::table('settings')->pluck('value', 'key');
        $lois     = DB::table('financing_lois')->get();
        $sites    = DB::table('venue_sites')->get();

        $emergencyTarget = (float)($settings['monthly_expenses'] ?? 230000) * 6; // 6 months expenses
        $venueTarget     = 15000000;
        $emergencyCurrent= (float)($settings['emergency_fund_current'] ?? 0);
        $venueCurrent    = (float)($settings['venue_fund_current']     ?? 0);
        $income          = (float)($settings['monthly_income']         ?? 0);
        $expenses        = (float)($settings['monthly_expenses']       ?? 0);
        $savings         = max(0, $income - $expenses);

        $monthsToEmergency = $savings > 0 ? ceil(($emergencyTarget - $emergencyCurrent) / $savings) : null;
        $monthsToVenue     = $savings > 0 ? ceil(($venueTarget - $venueCurrent) / $savings) : null;

        return response()->json([
            'emergency_fund' => [
                'current'          => $emergencyCurrent,
                'target'           => $emergencyTarget,
                'percent'          => $emergencyTarget > 0 ? round(($emergencyCurrent / $emergencyTarget) * 100, 1) : 0,
                'months_remaining' => $monthsToEmergency,
            ],
            'venue_fund' => [
                'current'          => $venueCurrent,
                'target'           => $venueTarget,
                'percent'          => $venueTarget > 0 ? round(($venueCurrent / $venueTarget) * 100, 1) : 0,
                'months_remaining' => $monthsToVenue,
            ],
            'monthly_savings' => $savings,
            'financing' => [
                'total'           => $lois->count(),
                'total_requested' => $lois->sum('amount_requested'),
                'total_approved'  => $lois->where('status', 'approved')->sum('amount_approved'),
                'pre_approved'    => $lois->where('status', 'pre_approved')->count(),
                'approved'        => $lois->where('status', 'approved')->count(),
            ],
            'sites' => [
                'total'       => $sites->count(),
                'shortlisted' => $sites->where('status', 'shortlisted')->count(),
                'visited'     => $sites->where('status', 'visited')->count(),
                'acquired'    => $sites->where('status', 'acquired')->count(),
            ],
            'gate3_ready' => (
                $emergencyCurrent >= $emergencyTarget &&
                $lois->whereIn('status', ['pre_approved', 'approved'])->count() >= 1 &&
                $sites->whereIn('status', ['shortlisted', 'negotiating', 'acquired'])->count() >= 2
            ),
        ]);
    }
}
