<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class TermSheetController extends Controller
{
    public function index(): JsonResponse
    {
        $sheets = DB::table('term_sheets')
            ->leftJoin('venue_sites', 'term_sheets.venue_site_id', '=', 'venue_sites.id')
            ->select('term_sheets.*', 'venue_sites.name as site_name', 'venue_sites.city as site_city')
            ->orderBy('term_sheets.created_at', 'desc')
            ->get();

        return response()->json([
            'data' => $sheets,
            'meta' => [
                'total'       => $sheets->count(),
                'signed'      => $sheets->where('status', 'signed')->count(),
                'negotiating' => $sheets->where('status', 'negotiating')->count(),
                'total_value' => $sheets->sum('deal_value'),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'              => 'required|string|max:255',
            'venue_site_id'      => 'nullable|exists:venue_sites,id',
            'type'               => 'required|in:purchase,lease,lease_to_own,joint_venture',
            'status'             => 'in:draft,sent,under_review,negotiating,signed,rejected,expired',
            'deal_value'         => 'nullable|numeric|min:0',
            'deposit_amount'     => 'nullable|numeric|min:0',
            'counterparty_name'  => 'nullable|string',
            'counterparty_email' => 'nullable|email',
            'counterparty_phone' => 'nullable|string',
            'sent_date'          => 'nullable|date',
            'signed_date'        => 'nullable|date',
            'expiry_date'        => 'nullable|date',
            'key_terms'          => 'nullable|string',
            'notes'              => 'nullable|string',
        ]);

        $id = DB::table('term_sheets')->insertGetId(array_merge($validated, [
            'created_by' => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return response()->json(DB::table('term_sheets')->find($id), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $sheet = DB::table('term_sheets')->find($id);
        if (!$sheet) return response()->json(['message' => 'Term sheet not found'], 404);

        $validated = $request->validate([
            'title'              => 'sometimes|string|max:255',
            'venue_site_id'      => 'nullable|exists:venue_sites,id',
            'type'               => 'sometimes|in:purchase,lease,lease_to_own,joint_venture',
            'status'             => 'sometimes|in:draft,sent,under_review,negotiating,signed,rejected,expired',
            'deal_value'         => 'nullable|numeric|min:0',
            'deposit_amount'     => 'nullable|numeric|min:0',
            'counterparty_name'  => 'nullable|string',
            'counterparty_email' => 'nullable|email',
            'counterparty_phone' => 'nullable|string',
            'sent_date'          => 'nullable|date',
            'signed_date'        => 'nullable|date',
            'expiry_date'        => 'nullable|date',
            'key_terms'          => 'nullable|string',
            'notes'              => 'nullable|string',
        ]);

        DB::table('term_sheets')->where('id', $id)->update(array_merge($validated, ['updated_at' => now()]));
        return response()->json(DB::table('term_sheets')->find($id));
    }

    public function destroy(int $id): JsonResponse
    {
        DB::table('term_sheets')->delete($id);
        return response()->json(null, 204);
    }
}
