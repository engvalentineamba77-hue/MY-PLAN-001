<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class VenueSeeder extends Seeder
{
    public function run(): void
    {
        // Disable FK checks for SQLite so we can truncate safely
        \DB::statement('PRAGMA foreign_keys = OFF');
        DB::table('event_talents')->delete();
        DB::table('events')->delete();
        DB::table('talents')->delete();
        DB::table('venues')->delete();
        \DB::statement('PRAGMA foreign_keys = ON');

        DB::table('venues')->insert([
            [
                'name'        => 'Roar Arena — Uyo',
                'address'     => '12 Nwaniba Road, Uyo, Akwa Ibom State',
                'city'        => 'akwa_ibom',
                'capacity'    => 500,
                'description' => 'Premier entertainment venue in Akwa Ibom — the flagship Roar Arena location.',
                'active'      => true,
                'created_at'  => now(),
                'updated_at'  => now(),
            ],
            [
                'name'        => 'Cultural Centre Calabar',
                'address'     => 'Cultural Centre Road, Calabar, Cross River State',
                'city'        => 'akwa_ibom',
                'capacity'    => 1200,
                'description' => 'Large cultural and entertainment complex ideal for festivals and concerts.',
                'active'      => true,
                'created_at'  => now(),
                'updated_at'  => now(),
            ],
            [
                'name'        => 'Roar Arena — Ibadan',
                'address'     => '45 Ring Road, Ibadan, Oyo State',
                'city'        => 'ibadan',
                'capacity'    => 750,
                'description' => 'Premier entertainment venue in Ibadan — serving the student and youth market.',
                'active'      => true,
                'created_at'  => now(),
                'updated_at'  => now(),
            ],
            [
                'name'        => 'Lekan Salami Sports Complex',
                'address'     => 'Adamasingba, Ibadan, Oyo State',
                'city'        => 'ibadan',
                'capacity'    => 2000,
                'description' => 'Multi-purpose stadium for large-scale events and concerts.',
                'active'      => true,
                'created_at'  => now(),
                'updated_at'  => now(),
            ],
        ]);
    }
}
