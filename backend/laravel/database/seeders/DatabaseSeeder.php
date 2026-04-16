<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            VenueSeeder::class,
            PhaseSeeder::class,
            SponsorSeeder::class,
            TalentSeeder::class,
            EventSeeder::class,
            FullDataSeeder::class,
        ]);
    }
}
