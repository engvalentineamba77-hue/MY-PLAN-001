<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use App\Models\Venue;

class EventSeeder extends Seeder
{
    public function run(): void
    {
        DB::statement('PRAGMA foreign_keys = OFF');
        DB::table('event_talents')->delete();
        DB::table('events')->delete();
        DB::statement('PRAGMA foreign_keys = ON');

        $organizer = User::where('email', 'valentine@valionstrategy.com')->first();
        if (!$organizer) return;

        $uyoVenue    = Venue::where('name', 'Roar Arena — Uyo')->first();
        $calabarVenue= Venue::where('name', 'Cultural Centre Calabar')->first();
        $ibadanVenue = Venue::where('name', 'Roar Arena — Ibadan')->first();
        $stadiumVenue= Venue::where('name', 'Lekan Salami Sports Complex')->first();

        if (!$uyoVenue || !$ibadanVenue) return;

        $events = [
            [
                'title'             => 'Roar Arena Grand Opening — Uyo',
                'description'       => 'The inaugural event at Roar Arena Uyo. A night of Afrobeats, comedy, and spoken word celebrating the launch of Akwa Ibom\'s premier entertainment venue. Featuring top local and national acts.',
                'venue_id'          => $uyoVenue->id,
                'organizer_id'      => $organizer->id,
                'start_time'        => now()->addDays(30)->setTime(18, 0),
                'end_time'          => now()->addDays(30)->setTime(23, 0),
                'city'              => 'akwa_ibom',
                'ticket_price'      => 5000.00,
                'max_attendees'     => 400,
                'current_attendees' => 87,
                'status'            => 'upcoming',
                'featured'          => true,
                'requirements'      => 'Smart casual dress code. No under-18s after 9pm.',
                'revenue'           => 0,
                'costs'             => 350000,
                'created_at'        => now(),
                'updated_at'        => now(),
            ],
            [
                'title'             => 'Calabar Comedy Night',
                'description'       => 'A hilarious evening of stand-up comedy at the Cultural Centre Calabar. Featuring Laughter King and three guest comedians. Perfect for families and corporate groups.',
                'venue_id'          => ($calabarVenue ?? $uyoVenue)->id,
                'organizer_id'      => $organizer->id,
                'start_time'        => now()->addDays(14)->setTime(19, 0),
                'end_time'          => now()->addDays(14)->setTime(22, 0),
                'city'              => 'akwa_ibom',
                'ticket_price'      => 3000.00,
                'max_attendees'     => 300,
                'current_attendees' => 145,
                'status'            => 'upcoming',
                'featured'          => false,
                'requirements'      => null,
                'revenue'           => 0,
                'costs'             => 180000,
                'created_at'        => now(),
                'updated_at'        => now(),
            ],
            [
                'title'             => 'Ibadan Youth Arts Festival',
                'description'       => 'A full-day arts festival celebrating Ibadan\'s vibrant youth culture. Dance performances, spoken word, live music, and art exhibitions. Free entry for students with valid ID.',
                'venue_id'          => $ibadanVenue->id,
                'organizer_id'      => $organizer->id,
                'start_time'        => now()->addDays(21)->setTime(12, 0),
                'end_time'          => now()->addDays(21)->setTime(22, 0),
                'city'              => 'ibadan',
                'ticket_price'      => 1500.00,
                'max_attendees'     => 600,
                'current_attendees' => 210,
                'status'            => 'upcoming',
                'featured'          => true,
                'requirements'      => 'Students with valid ID get 50% discount.',
                'revenue'           => 0,
                'costs'             => 420000,
                'created_at'        => now(),
                'updated_at'        => now(),
            ],
            [
                'title'             => 'Roar Arena Ibadan — Soft Launch',
                'description'       => 'Exclusive soft launch event for Roar Arena Ibadan. Invite-only evening for sponsors, partners, and media. Showcasing the venue facilities and upcoming event calendar.',
                'venue_id'          => $ibadanVenue->id,
                'organizer_id'      => $organizer->id,
                'start_time'        => now()->addDays(7)->setTime(17, 0),
                'end_time'          => now()->addDays(7)->setTime(21, 0),
                'city'              => 'ibadan',
                'ticket_price'      => null,
                'max_attendees'     => 150,
                'current_attendees' => 62,
                'status'            => 'upcoming',
                'featured'          => false,
                'requirements'      => 'Invite only. Smart formal dress code.',
                'revenue'           => 0,
                'costs'             => 250000,
                'created_at'        => now(),
                'updated_at'        => now(),
            ],
            [
                'title'             => 'Afrobeats Night — Uyo',
                'description'       => 'A high-energy Afrobeats night featuring DJ Roar and Afro Moves dance troupe. Live performances, dance battles, and non-stop music until midnight.',
                'venue_id'          => $uyoVenue->id,
                'organizer_id'      => $organizer->id,
                'start_time'        => now()->subDays(10)->setTime(20, 0),
                'end_time'          => now()->subDays(10)->setTime(24, 0),
                'city'              => 'akwa_ibom',
                'ticket_price'      => 4000.00,
                'max_attendees'     => 450,
                'current_attendees' => 450,
                'status'            => 'completed',
                'featured'          => false,
                'requirements'      => null,
                'revenue'           => 1800000,
                'costs'             => 620000,
                'created_at'        => now()->subDays(30),
                'updated_at'        => now(),
            ],
        ];

        foreach ($events as $event) {
            DB::table('events')->insert($event);
        }

        // Link talents to events via pivot table
        $djRoar      = DB::table('talents')->where('stage_name', 'DJ Roar')->value('id');
        $laughterKing= DB::table('talents')->where('stage_name', 'Laughter King')->value('id');
        $afroMoves   = DB::table('talents')->where('stage_name', 'Afro Moves')->value('id');
        $spokenFire  = DB::table('talents')->where('stage_name', 'Spoken Fire')->value('id');
        $stageCraft  = DB::table('talents')->where('stage_name', 'Stage Craft NG')->value('id');

        $grandOpening   = DB::table('events')->where('title', 'Roar Arena Grand Opening — Uyo')->value('id');
        $comedyNight    = DB::table('events')->where('title', 'Calabar Comedy Night')->value('id');
        $artsFestival   = DB::table('events')->where('title', 'Ibadan Youth Arts Festival')->value('id');
        $afrobeatsNight = DB::table('events')->where('title', 'Afrobeats Night — Uyo')->value('id');

        $pivots = [
            ['event_id' => $grandOpening,   'talent_id' => $djRoar],
            ['event_id' => $grandOpening,   'talent_id' => $stageCraft],
            ['event_id' => $comedyNight,    'talent_id' => $laughterKing],
            ['event_id' => $artsFestival,   'talent_id' => $afroMoves],
            ['event_id' => $artsFestival,   'talent_id' => $spokenFire],
            ['event_id' => $afrobeatsNight, 'talent_id' => $djRoar],
            ['event_id' => $afrobeatsNight, 'talent_id' => $afroMoves],
        ];

        foreach ($pivots as $pivot) {
            if ($pivot['event_id'] && $pivot['talent_id']) {
                DB::table('event_talents')->insertOrIgnore($pivot);
            }
        }
    }
}
