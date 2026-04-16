<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Event;
use Illuminate\Http\JsonResponse;

class EventController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Event::with(['venue', 'organizer']);

        if ($request->search) {
            $query->search($request->search);
        }
        if ($request->city) {
            $query->byCity($request->city);
        }
        if ($request->status) {
            $query->where('status', $request->status);
        }
        if ($request->featured) {
            $query->featured();
        }

        $events = $query
            ->orderByRaw("CASE status WHEN 'upcoming' THEN 0 WHEN 'ongoing' THEN 1 WHEN 'completed' THEN 2 ELSE 3 END")
            ->orderBy('start_time')
            ->paginate($request->get('limit', 20));

        return response()->json([
            'data' => $events->items(),
            'meta' => [
                'total'        => $events->total(),
                'current_page' => $events->currentPage(),
                'last_page'    => $events->lastPage(),
                'per_page'     => $events->perPage(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'venue_id' => 'required|exists:venues,id',
            'start_time' => 'required|date',
            'end_time' => 'required|date|after:start_time',
            'city' => 'required|in:akwa_ibom,ibadan,lagos,port_harcourt',
            'ticket_price' => 'nullable|numeric|min:0',
            'max_attendees' => 'required|integer|min:1',
            'image_url' => 'nullable|url',
            'talent_ids' => 'nullable|array',
            'talent_ids.*' => 'exists:talents,id',
            'requirements' => 'nullable|string',
            'featured' => 'boolean',
            'status' => 'sometimes|in:upcoming,ongoing,completed,cancelled',
        ]);

        $validated['organizer_id'] = $request->user()->id;
        $event = Event::create($validated);
        
        if (isset($validated['talent_ids'])) {
            $event->talents()->attach($validated['talent_ids']);
        }

        return response()->json($event->load(['venue', 'organizer', 'talents']), 201);
    }

    public function show(Event $event): JsonResponse
    {
        return response()->json($event->load(['venue', 'organizer', 'talents']));
    }

    public function update(Request $request, Event $event): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'venue_id' => 'sometimes|exists:venues,id',
            'start_time' => 'sometimes|date',
            'end_time' => 'sometimes|date|after:start_time',
            'city' => 'sometimes|in:akwa_ibom,ibadan,lagos,port_harcourt',
            'ticket_price' => 'nullable|numeric|min:0',
            'max_attendees' => 'sometimes|integer|min:1',
            'image_url' => 'nullable|url',
            'talent_ids' => 'nullable|array',
            'talent_ids.*' => 'exists:talents,id',
            'requirements' => 'nullable|string',
            'featured' => 'boolean',
            'status' => 'sometimes|in:upcoming,ongoing,completed,cancelled',
            'revenue' => 'nullable|numeric|min:0',
            'costs' => 'nullable|numeric|min:0',
        ]);

        $event->update($validated);
        
        if (isset($validated['talent_ids'])) {
            $event->talents()->sync($validated['talent_ids']);
        }

        return response()->json($event->load(['venue', 'organizer', 'talents']));
    }

    public function destroy(Event $event): JsonResponse
    {
        $event->delete();
        return response()->json(null, 204);
    }
}
