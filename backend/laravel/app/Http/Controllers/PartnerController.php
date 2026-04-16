<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class PartnerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = DB::table('partners')
            ->join('users', 'partners.created_by', '=', 'users.id')
            ->select('partners.*', 'users.name as created_by_name')
            ->orderBy('partners.created_at', 'desc');

        if ($request->status) {
            $query->where('partners.status', $request->status);
        }
        if ($request->type) {
            $query->where('partners.type', $request->type);
        }

        $partners = $query->get();

        return response()->json([
            'data' => $partners,
            'meta' => [
                'total'      => $partners->count(),
                'prospects'  => $partners->where('status', 'prospect')->count(),
                'negotiating'=> $partners->whereIn('status', ['contacted','negotiating'])->count(),
                'loi_sent'   => $partners->where('status', 'loi_sent')->count(),
                'active'     => $partners->where('status', 'active')->count(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'company_name'  => 'required|string|max:255',
            'contact_name'  => 'required|string|max:255',
            'contact_email' => 'required|email',
            'contact_phone' => 'nullable|string',
            'type'          => 'required|in:anchor,strategic,media,technology,financial,community',
            'status'        => 'in:prospect,contacted,negotiating,loi_sent,loi_signed,active,inactive',
            'description'   => 'nullable|string',
            'deal_value'    => 'nullable|numeric|min:0',
            'website'       => 'nullable|url',
            'notes'         => 'nullable|string',
        ]);

        $id = DB::table('partners')->insertGetId(array_merge($validated, [
            'created_by' => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return response()->json(DB::table('partners')->find($id), 201);
    }

    public function show(int $id): JsonResponse
    {
        $partner = DB::table('partners')->find($id);
        if (!$partner) return response()->json(['message' => 'Partner not found'], 404);
        return response()->json($partner);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $partner = DB::table('partners')->find($id);
        if (!$partner) return response()->json(['message' => 'Partner not found'], 404);

        $validated = $request->validate([
            'company_name'   => 'sometimes|string|max:255',
            'contact_name'   => 'sometimes|string|max:255',
            'contact_email'  => 'sometimes|email',
            'contact_phone'  => 'nullable|string',
            'type'           => 'sometimes|in:anchor,strategic,media,technology,financial,community',
            'status'         => 'sometimes|in:prospect,contacted,negotiating,loi_sent,loi_signed,active,inactive',
            'description'    => 'nullable|string',
            'deal_value'     => 'nullable|numeric|min:0',
            'website'        => 'nullable|url',
            'loi_sent_date'  => 'nullable|date',
            'loi_signed_date'=> 'nullable|date',
            'contract_start' => 'nullable|date',
            'contract_end'   => 'nullable|date',
            'notes'          => 'nullable|string',
        ]);

        DB::table('partners')->where('id', $id)->update(array_merge($validated, ['updated_at' => now()]));
        return response()->json(DB::table('partners')->find($id));
    }

    public function destroy(int $id): JsonResponse
    {
        DB::table('partners')->delete($id);
        return response()->json(null, 204);
    }

    /** Send LOI — updates status and records date */
    public function sendLOI(int $id): JsonResponse
    {
        DB::table('partners')->where('id', $id)->update([
            'status'        => 'loi_sent',
            'loi_sent_date' => now()->toDateString(),
            'updated_at'    => now(),
        ]);
        return response()->json(DB::table('partners')->find($id));
    }

    /** Sign LOI — updates status and records date */
    public function signLOI(int $id): JsonResponse
    {
        DB::table('partners')->where('id', $id)->update([
            'status'          => 'loi_signed',
            'loi_signed_date' => now()->toDateString(),
            'updated_at'      => now(),
        ]);
        return response()->json(DB::table('partners')->find($id));
    }
}
