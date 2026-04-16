<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Ticket;
use App\Models\Event;
use Illuminate\Http\JsonResponse;

class TicketController extends Controller
{
    public function index(Request $request, int $id): JsonResponse
    {
        $event = Event::findOrFail($id);
        $tickets = $event->tickets()->with('user')->get();
        return response()->json(['data' => $tickets]);
    }

    public function store(Request $request, int $id): JsonResponse
    {
        $event = Event::findOrFail($id);

        if ($event->status !== 'upcoming') {
            return response()->json(['message' => 'Tickets are only available for upcoming events.'], 422);
        }

        $validated = $request->validate([
            'quantity' => 'required|integer|min:1|max:10',
            'notes'    => 'nullable|string',
        ]);

        $available = $event->max_attendees - $event->current_attendees;
        if ($validated['quantity'] > $available) {
            return response()->json(['message' => "Only {$available} tickets remaining."], 422);
        }

        $ticket = $event->tickets()->create([
            'user_id'       => auth()->id(),
            'quantity'      => $validated['quantity'],
            'total_price'   => $validated['quantity'] * ($event->ticket_price ?? 0),
            'status'        => 'confirmed',
            'purchase_date' => now(),
            'notes'         => $validated['notes'] ?? null,
        ]);

        // Update attendee count on the event
        $event->increment('current_attendees', $validated['quantity']);

        return response()->json($ticket->load('user'), 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $ticket = Ticket::with(['user', 'event'])->findOrFail($id);
        return response()->json($ticket);
    }

    public function checkIn(Request $request, int $id): JsonResponse
    {
        $ticket = Ticket::findOrFail($id);
        $ticket->update([
            'checked_in'     => true,
            'check_in_time'  => now(),
        ]);
        return response()->json($ticket->fresh());
    }
}
