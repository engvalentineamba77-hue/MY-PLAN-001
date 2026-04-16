<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Sponsor;

class SponsorSeeder extends Seeder
{
    public function run()
    {
        Sponsor::firstOrCreate(
            ['contact_email' => 'sponsor@techinnovations.com'],
            [
                'company_name' => 'Tech Innovations Ltd',
                'contact_phone' => '+234-800-123-4567',
                'sponsorship_level' => 'platinum',
                'logo_url' => 'https://example.com/tech-innovations-logo.jpg',
                'website' => 'https://techinnovations.com',
                'description' => 'Leading technology solutions provider',
                'sponsorship_amount' => 5000000,
                'active' => true,
                'contract_start' => '2024-01-01',
                'contract_end' => '2024-12-31',
                'benefits' => ['naming_rights', 'premium_placement', 'exclusive_partnership'],
            ]
        );

        Sponsor::firstOrCreate(
            ['contact_email' => 'partnerships@creativearts.org'],
            [
                'company_name' => 'Creative Arts Foundation',
                'contact_phone' => '+234-800-987-6543',
                'sponsorship_level' => 'gold',
                'logo_url' => 'https://example.com/creative-arts-logo.jpg',
                'website' => 'https://creativearts.org',
                'description' => 'Supporting creative talent development',
                'sponsorship_amount' => 2500000,
                'active' => true,
                'contract_start' => '2024-01-01',
                'contract_end' => '2024-12-31',
                'benefits' => ['brand_placement', 'event_sponsorship', 'talent_support'],
            ]
        );
    }
}
