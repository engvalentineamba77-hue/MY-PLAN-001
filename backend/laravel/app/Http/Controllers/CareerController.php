<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class CareerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = DB::table('career_applications')
            ->where('user_id', $request->user()->id)
            ->orderBy('applied_date', 'desc')
            ->orderBy('created_at', 'desc');

        if ($request->type)   $query->where('type', $request->type);
        if ($request->status) $query->where('status', $request->status);

        $apps = $query->get();

        return response()->json([
            'data' => $apps,
            'meta' => [
                'total'     => $apps->count(),
                'applied'   => $apps->where('status', 'applied')->count(),
                'interview' => $apps->where('status', 'interview')->count(),
                'offer'     => $apps->where('status', 'offer')->count(),
                'accepted'  => $apps->where('status', 'accepted')->count(),
                'rejected'  => $apps->where('status', 'rejected')->count(),
                'marine'    => $apps->where('type', 'marine')->count(),
                'tech'      => $apps->where('type', 'tech')->count(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'company'        => 'required|string|max:255',
            'position'       => 'required|string|max:255',
            'type'           => 'in:marine,tech,trading,other',
            'status'         => 'in:draft,applied,interview,offer,rejected,withdrawn,accepted',
            'applied_date'   => 'nullable|date',
            'follow_up_date' => 'nullable|date',
            'interview_date' => 'nullable|date',
            'salary_offered' => 'nullable|numeric',
            'currency'       => 'nullable|string|max:10',
            'location'       => 'nullable|string',
            'contact_name'   => 'nullable|string',
            'contact_email'  => 'nullable|email',
            'source'         => 'nullable|string',
            'notes'          => 'nullable|string',
            'cv_version'     => 'nullable|string',
        ]);

        $id = DB::table('career_applications')->insertGetId(array_merge($validated, [
            'user_id'    => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return response()->json(DB::table('career_applications')->find($id), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $app = DB::table('career_applications')->where('id', $id)->where('user_id', $request->user()->id)->first();
        if (!$app) return response()->json(['message' => 'Application not found'], 404);

        $validated = $request->validate([
            'company'        => 'sometimes|string|max:255',
            'position'       => 'sometimes|string|max:255',
            'type'           => 'sometimes|in:marine,tech,trading,other',
            'status'         => 'sometimes|in:draft,applied,interview,offer,rejected,withdrawn,accepted',
            'applied_date'   => 'nullable|date',
            'follow_up_date' => 'nullable|date',
            'interview_date' => 'nullable|date',
            'salary_offered' => 'nullable|numeric',
            'currency'       => 'nullable|string|max:10',
            'location'       => 'nullable|string',
            'contact_name'   => 'nullable|string',
            'contact_email'  => 'nullable|email',
            'source'         => 'nullable|string',
            'notes'          => 'nullable|string',
            'cv_version'     => 'nullable|string',
        ]);

        DB::table('career_applications')->where('id', $id)->update(array_merge($validated, ['updated_at' => now()]));
        return response()->json(DB::table('career_applications')->find($id));
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        DB::table('career_applications')->where('id', $id)->where('user_id', $request->user()->id)->delete();
        return response()->json(null, 204);
    }
}
