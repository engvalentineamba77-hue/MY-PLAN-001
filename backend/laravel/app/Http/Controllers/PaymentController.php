<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Ticket;
use App\Services\PaystackService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    public function __construct(private PaystackService $paystack) {}

    /**
     * Initiate a ticket purchase — returns Paystack authorization URL.
     * Frontend opens this URL in a popup or redirect.
     */
    public function initiate(Request $request, int $eventId): JsonResponse
    {
        $event = Event::findOrFail($eventId);

        if ($event->status !== 'upcoming') {
            return response()->json(['message' => 'Tickets are only available for upcoming events.'], 422);
        }

        $validated = $request->validate([
            'quantity' => 'required|integer|min:1|max:10',
        ]);

        $available = $event->max_attendees - $event->current_attendees;
        if ($validated['quantity'] > $available) {
            return response()->json(['message' => "Only {$available} tickets remaining."], 422);
        }

        $totalNaira = $validated['quantity'] * ($event->ticket_price ?? 0);

        // Free events — skip payment, create ticket directly
        if ($totalNaira == 0) {
            return $this->createFreeTicket($event, $validated['quantity'], $request->user());
        }

        $reference = PaystackService::generateReference('TKT');

        // Store pending ticket so we can confirm on callback
        $ticket = $event->tickets()->create([
            'user_id'             => $request->user()->id,
            'quantity'            => $validated['quantity'],
            'total_price'         => $totalNaira,
            'status'              => 'pending',
            'payment_reference'   => $reference,
            'purchase_date'       => now(),
        ]);

        try {
            $payment = $this->paystack->initializeTransaction(
                email:       $request->user()->email,
                amountKobo:  PaystackService::toKobo($totalNaira),
                reference:   $reference,
                metadata:    [
                    'ticket_id' => $ticket->id,
                    'event_id'  => $event->id,
                    'user_id'   => $request->user()->id,
                    'quantity'  => $validated['quantity'],
                ]
            );

            return response()->json([
                'ticket_id'         => $ticket->id,
                'reference'         => $reference,
                'authorization_url' => $payment['authorization_url'],
                'access_code'       => $payment['access_code'],
                'amount'            => $totalNaira,
                'public_key'        => config('services.paystack.public_key'),
            ]);
        } catch (\Exception $e) {
            // Clean up pending ticket if Paystack init fails
            $ticket->delete();
            return response()->json(['message' => 'Payment initialization failed. Please try again.'], 500);
        }
    }

    /**
     * Paystack webhook / callback — verify and confirm ticket.
     */
    public function callback(Request $request): JsonResponse
    {
        $reference = $request->get('reference') ?? $request->get('trxref');

        if (!$reference) {
            return response()->json(['message' => 'No reference provided'], 400);
        }

        try {
            $data = $this->paystack->verifyTransaction($reference);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Verification failed'], 400);
        }

        if ($data['status'] !== 'success') {
            return response()->json(['message' => 'Payment not successful', 'status' => $data['status']], 400);
        }

        // Find and confirm the ticket
        $ticket = Ticket::where('payment_reference', $reference)->first();
        if (!$ticket) {
            return response()->json(['message' => 'Ticket not found'], 404);
        }

        if ($ticket->status === 'confirmed') {
            return response()->json(['message' => 'Already confirmed', 'ticket' => $ticket]);
        }

        DB::transaction(function () use ($ticket) {
            $ticket->update(['status' => 'confirmed']);
            // Update event attendee count
            Event::where('id', $ticket->event_id)->increment('current_attendees', $ticket->quantity);
        });

        return response()->json([
            'message' => 'Payment confirmed!',
            'ticket'  => $ticket->fresh()->load('event'),
        ]);
    }

    /**
     * Verify a payment by reference (called from frontend after Paystack popup closes).
     */
    public function verify(Request $request): JsonResponse
    {
        $validated = $request->validate(['reference' => 'required|string']);

        try {
            $data = $this->paystack->verifyTransaction($validated['reference']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Verification failed'], 400);
        }

        if ($data['status'] !== 'success') {
            return response()->json(['message' => 'Payment not successful', 'paystack_status' => $data['status']], 400);
        }

        $ticket = Ticket::where('payment_reference', $validated['reference'])->first();
        if (!$ticket) {
            return response()->json(['message' => 'Ticket not found'], 404);
        }

        if ($ticket->status !== 'confirmed') {
            DB::transaction(function () use ($ticket) {
                $ticket->update(['status' => 'confirmed']);
                Event::where('id', $ticket->event_id)->increment('current_attendees', $ticket->quantity);
            });
        }

        return response()->json([
            'message' => 'Payment verified!',
            'ticket'  => $ticket->fresh()->load('event'),
        ]);
    }

    /**
     * Get all tickets for the authenticated user.
     */
    public function myTickets(Request $request): JsonResponse
    {
        $tickets = Ticket::with('event.venue')
            ->where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json(['data' => $tickets]);
    }

    private function createFreeTicket(Event $event, int $quantity, $user): JsonResponse
    {
        $ticket = $event->tickets()->create([
            'user_id'       => $user->id,
            'quantity'      => $quantity,
            'total_price'   => 0,
            'status'        => 'confirmed',
            'purchase_date' => now(),
        ]);
        $event->increment('current_attendees', $quantity);

        return response()->json([
            'ticket_id' => $ticket->id,
            'message'   => 'RSVP confirmed! Free event.',
            'ticket'    => $ticket->load('event'),
            'free'      => true,
        ], 201);
    }
}
